import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Projects } from '../../services/projects';
import { Project, ProjectStatus } from '../../models/project';

@Component({
  selector: 'app-project-details',
  imports: [DatePipe, RouterLink],
  templateUrl: './project-details.html',
  styleUrl: './project-details.css',
})
export class ProjectDetails implements OnInit {
  private route = inject(ActivatedRoute);
  private projectsService = inject(Projects);

  readonly statusNames = ProjectStatus;

  project = signal<Project | null>(null);
  loading = signal(true);
  notFound = signal(false);
  errorMessage = signal('');

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(id) || id <= 0) {
      this.notFound.set(true);
      this.loading.set(false);
      return;
    }

    this.projectsService.getById(id).subscribe({
      next: (project) => {
        this.project.set(project);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        if (err.status === 404) {
          this.notFound.set(true);
        } else {
          this.errorMessage.set('Could not load the project. Please try again.');
        }
        this.loading.set(false);
      },
    });
  }
}
