import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Project, ProjectListResponse, ProjectQuery, ProjectRequest } from '../models/project';

@Injectable({
  providedIn: 'root',
})
export class Projects {
  private httpClient = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/projects`;

  getAll(query: ProjectQuery = {}) {
    let params = new HttpParams();

    if (query.search) {
      params = params.set('search', query.search);
    }
    // status 0 (Planned) is falsy, so compare with null/undefined instead of a plain if
    if (query.status !== undefined && query.status !== null) {
      params = params.set('status', query.status);
    }
    if (query.page) {
      params = params.set('page', query.page);
    }
    if (query.pageSize) {
      params = params.set('pageSize', query.pageSize);
    }
    if (query.sortBy) {
      params = params.set('sortBy', query.sortBy);
    }
    if (query.sortDir) {
      params = params.set('sortDir', query.sortDir);
    }

    return this.httpClient.get<ProjectListResponse>(this.url, { params });
  }

  getById(id: number) {
    return this.httpClient.get<Project>(`${this.url}/${id}`);
  }

  create(project: ProjectRequest) {
    return this.httpClient.post<Project>(this.url, project);
  }

  update(id: number, project: ProjectRequest) {
    return this.httpClient.put<Project>(`${this.url}/${id}`, project);
  }

  delete(id: number) {
    return this.httpClient.delete<void>(`${this.url}/${id}`);
  }
}
