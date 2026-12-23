import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Projects } from '../../services/projects';
import { ProjectRequest, ProjectStatus } from '../../models/project';

// One form for both /projects/new (create) and /projects/:id/edit (edit)
@Component({
  selector: 'app-project-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './project-form.html',
  styleUrl: './project-form.css',
})
export class ProjectForm implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private projectsService = inject(Projects);

  readonly statusNames = ProjectStatus;
  readonly statusOptions = [ProjectStatus.Planned, ProjectStatus.Active, ProjectStatus.Completed];

  // Same rules as the API: name required (not only spaces), max 100; description max 500
  form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100), Validators.pattern(/\S/)],
    }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(500)],
    }),
    status: new FormControl<ProjectStatus>(ProjectStatus.Planned, { nonNullable: true }),
  });

  projectId: number | null = null;
  loadingProject = signal(false);
  saving = signal(false);
  notFound = signal(false);
  errorMessage = signal('');

  get isEdit() {
    return this.projectId !== null;
  }

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam === null) {
      return; // create mode
    }

    const id = Number(idParam);
    if (!Number.isInteger(id) || id <= 0) {
      this.notFound.set(true);
      return;
    }

    // Edit mode: load the project first, then fill the form
    this.projectId = id;
    this.loadingProject.set(true);
    this.projectsService.getById(id).subscribe({
      next: (project) => {
        this.form.setValue({
          name: project.name,
          description: project.description ?? '',
          status: project.status,
        });
        this.loadingProject.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loadingProject.set(false);
        if (err.status === 404) {
          this.notFound.set(true);
        } else {
          this.errorMessage.set('Could not load the project. Please try again.');
        }
      },
    });
  }

  onSubmit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }

    const { name, description, status } = this.form.getRawValue();
    const body: ProjectRequest = {
      name: name.trim(),
      description: description.trim() || null,
      status,
    };

    this.saving.set(true);
    this.errorMessage.set('');

    const request = this.isEdit
      ? this.projectsService.update(this.projectId!, body)
      : this.projectsService.create(body);

    request.subscribe({
      next: () => this.router.navigate(['/projects']),
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.showServerError(err);
      },
    });
  }

  private showServerError(err: HttpErrorResponse) {
    if (err.status === 409) {
      this.form.controls.name.setErrors({ duplicate: true });
    } else if (err.status === 404) {
      this.notFound.set(true);
    } else if (err.status === 400 && err.error?.errors) {
      this.showFieldErrors(err.error.errors);
    } else if (err.status === 0) {
      this.errorMessage.set(
        'Could not reach the server. Please check your connection and try again.',
      );
    } else {
      this.errorMessage.set('Could not save the project. Please try again.');
    }
  }

  // A 400 from the API looks like { errors: { Name: ["..."] } }: show each message under its field
  private showFieldErrors(errors: Record<string, string[]>) {
    for (const [field, messages] of Object.entries(errors)) {
      const key = field.charAt(0).toLowerCase() + field.slice(1);
      const control = this.form.get(key);
      if (control) {
        control.setErrors({ server: messages[0] });
      } else {
        this.errorMessage.set(messages[0]);
      }
    }
  }
}
