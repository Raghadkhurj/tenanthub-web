import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { Projects } from '../../services/projects';
import { Project, ProjectStatus } from '../../models/project';

type SortColumn = 'name' | 'createdDate';

@Component({
  selector: 'app-project-list',
  imports: [DatePipe, RouterLink, ReactiveFormsModule],
  templateUrl: './project-list.html',
  styleUrl: './project-list.css',
})
export class ProjectList implements OnInit {
  private projectsService = inject(Projects);
  private request?: Subscription;

  readonly pageSize = 10;

  // Lets the template show "Active" instead of 1
  readonly statusNames = ProjectStatus;
  readonly statusOptions = [ProjectStatus.Planned, ProjectStatus.Active, ProjectStatus.Completed];

  // Filters
  searchControl = new FormControl('', { nonNullable: true });
  statusControl = new FormControl<ProjectStatus | null>(null);

  // List
  projects = signal<Project[]>([]);
  totalCount = signal(0);
  loading = signal(true);
  errorMessage = signal('');

  // Paging and sorting
  page = signal(1);
  sortBy = signal<SortColumn>('createdDate');
  sortDir = signal<'asc' | 'desc'>('desc');
  totalPages = computed(() => Math.max(1, Math.ceil(this.totalCount() / this.pageSize)));

  // Delete: first click asks "are you sure?" in the row, second click deletes
  confirmingId = signal<number | null>(null);
  deleting = signal(false);
  deleteError = signal('');

  constructor() {
    // Search only after the user stops typing for 300 ms
    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe(() => this.goToPage(1));

    this.statusControl.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.goToPage(1));
  }

  ngOnInit() {
    this.loadProjects();
  }

  loadProjects() {
    this.loading.set(true);
    this.errorMessage.set('');
    this.confirmingId.set(null);

    // Cancel the previous request, so an old slow answer can't replace a newer one
    this.request?.unsubscribe();

    this.request = this.projectsService
      .getAll({
        search: this.searchControl.value.trim(),
        status: this.statusControl.value,
        page: this.page(),
        pageSize: this.pageSize,
        sortBy: this.sortBy(),
        sortDir: this.sortDir(),
      })
      .subscribe({
        next: (response) => {
          this.projects.set(response.items);
          this.totalCount.set(response.totalCount);
          this.loading.set(false);
        },
        error: () => {
          this.errorMessage.set('Could not load projects. Please try again.');
          this.loading.set(false);
        },
      });
  }

  sort(column: SortColumn) {
    if (this.sortBy() === column) {
      this.sortDir.set(this.sortDir() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortBy.set(column);
      // Names read best A to Z, dates newest first
      this.sortDir.set(column === 'name' ? 'asc' : 'desc');
    }
    this.goToPage(1);
  }

  sortArrow(column: SortColumn) {
    if (this.sortBy() !== column) {
      return '';
    }
    return this.sortDir() === 'asc' ? '▲' : '▼';
  }

  goToPage(page: number) {
    this.page.set(page);
    this.loadProjects();
  }

  deleteProject(id: number) {
    this.deleting.set(true);
    this.deleteError.set('');

    this.projectsService.delete(id).subscribe({
      next: () => this.afterDelete(),
      error: (err: HttpErrorResponse) => {
        // 404 means it was already deleted (for example in another tab), so just refresh
        if (err.status === 404) {
          this.afterDelete();
          return;
        }
        this.deleting.set(false);
        this.deleteError.set('Could not delete the project. Please try again.');
      },
    });
  }

  private afterDelete() {
    this.deleting.set(false);
    // If we deleted the only project on this page, go back one page
    if (this.projects().length === 1 && this.page() > 1) {
      this.page.set(this.page() - 1);
    }
    this.loadProjects();
  }

  hasFilters() {
    return this.searchControl.value.trim() !== '' || this.statusControl.value !== null;
  }
}
