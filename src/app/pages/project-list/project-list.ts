import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Projects } from '../../services/projects';
import { Project, ProjectStatus } from '../../models/project';

@Component({
  selector: 'app-project-list',
  imports: [DatePipe, RouterLink],
  templateUrl: './project-list.html',
  styleUrl: './project-list.css',
})
export class ProjectList implements OnInit {
  private projectsService = inject(Projects);

  projects = signal<Project[]>([]);
  totalCount = signal(0);
  loading = signal(true);
  errorMessage = signal('');

  // Lets the template show "Active" instead of 1
  readonly statusNames = ProjectStatus;

  ngOnInit() {
    this.loadProjects();
  }

  loadProjects() {
    this.loading.set(true);
    this.errorMessage.set('');

    this.projectsService.getAll().subscribe({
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
}
