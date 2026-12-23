export enum ProjectStatus {
  Planned = 0,
  Active = 1,
  Completed = 2,
}

export interface Project {
  id: number;
  name: string;
  description: string | null;
  status: ProjectStatus;
  createdDate: string;
}

export interface ProjectListResponse {
  items: Project[];
  page: number;
  pageSize: number;
  totalCount: number;
}

export interface ProjectRequest {
  name: string;
  description: string | null;
  status: ProjectStatus;
}

export interface ProjectQuery {
  search?: string;
  status?: ProjectStatus | null;
  page?: number;
  pageSize?: number;
  sortBy?: 'name' | 'createdDate';
  sortDir?: 'asc' | 'desc';
}
