import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ProjectList } from './project-list';
import { environment } from '../../../environments/environment';

describe('ProjectList', () => {
  let component: ProjectList;
  let fixture: ComponentFixture<ProjectList>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectList],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectList);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the empty state when the API returns no items', async () => {
    await fixture.whenStable();

    httpMock
      .expectOne((req) => req.url === `${environment.apiUrl}/projects`)
      .flush({ items: [], page: 1, pageSize: 10, totalCount: 0 });
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('No projects yet');
  });

  it('deletes a project only after confirming, then reloads the list', async () => {
    const listUrl = `${environment.apiUrl}/projects`;
    const project = {
      id: 1,
      name: 'Website',
      description: null,
      status: 1,
      createdDate: '2026-12-14T09:00:00',
    };

    await fixture.whenStable();
    httpMock
      .expectOne((req) => req.url === listUrl)
      .flush({ items: [project], page: 1, pageSize: 10, totalCount: 1 });
    await fixture.whenStable();

    // First click only asks for confirmation
    fixture.nativeElement.querySelector('.link-danger').click();
    await fixture.whenStable();
    httpMock.expectNone((req) => req.method === 'DELETE');

    // Confirm: the project is deleted and the list is loaded again
    fixture.nativeElement.querySelector('button.danger').click();
    httpMock.expectOne((req) => req.method === 'DELETE' && req.url === `${listUrl}/1`).flush(null);
    httpMock
      .expectOne((req) => req.method === 'GET' && req.url === listUrl)
      .flush({ items: [], page: 1, pageSize: 10, totalCount: 0 });
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('No projects yet');
  });
});
