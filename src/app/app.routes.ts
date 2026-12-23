import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Home } from './pages/home/home';
import { ProjectList } from './pages/project-list/project-list';
import { ProjectForm } from './pages/project-form/project-form';
import { ProjectDetails } from './pages/project-details/project-details';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'home', component: Home, canActivate: [authGuard] },
  { path: 'projects', component: ProjectList, canActivate: [authGuard] },
  // 'new' must come before ':id', or "new" would be read as a project id
  { path: 'projects/new', component: ProjectForm, canActivate: [authGuard] },
  { path: 'projects/:id', component: ProjectDetails, canActivate: [authGuard] },
  { path: 'projects/:id/edit', component: ProjectForm, canActivate: [authGuard] },
];
