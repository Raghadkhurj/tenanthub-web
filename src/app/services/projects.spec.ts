import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Projects } from './projects';
import { ProjectStatus } from '../models/project';
import { environment } from '../../environments/environment';

describe('Projects', () => {
  let service: Projects;
  let httpMock: HttpTestingController;
  const url = `${environment.apiUrl}/projects`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(Projects);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('sends search, status, paging and sorting as query parameters', () => {
    service
      .getAll({
        search: 'web',
        status: ProjectStatus.Active,
        page: 2,
        pageSize: 5,
        sortBy: 'name',
        sortDir: 'asc',
      })
      .subscribe();

    const req = httpMock.expectOne((r) => r.url === url);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('search')).toBe('web');
    expect(req.request.params.get('status')).toBe('1');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('pageSize')).toBe('5');
    expect(req.request.params.get('sortBy')).toBe('name');
    expect(req.request.params.get('sortDir')).toBe('asc');
    req.flush({ items: [], page: 2, pageSize: 5, totalCount: 0 });
  });

  it('sends status 0 (Planned) and leaves out an empty search', () => {
    service.getAll({ search: '', status: ProjectStatus.Planned }).subscribe();

    const req = httpMock.expectOne((r) => r.url === url);
    expect(req.request.params.get('status')).toBe('0');
    expect(req.request.params.has('search')).toBe(false);
    req.flush({ items: [], page: 1, pageSize: 10, totalCount: 0 });
  });

  it('calls the project URL for get, update and delete', () => {
    const body = { name: 'Website', description: null, status: ProjectStatus.Active };

    service.getById(7).subscribe();
    service.update(7, body).subscribe();
    service.delete(7).subscribe();

    const requests = httpMock.match(`${url}/7`);
    expect(requests.map((r) => r.request.method)).toEqual(['GET', 'PUT', 'DELETE']);
    expect(requests[1].request.body).toEqual(body);
    requests.forEach((r) => r.flush(null));
  });
});
