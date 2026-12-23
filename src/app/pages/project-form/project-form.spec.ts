import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ProjectForm } from './project-form';

describe('ProjectForm', () => {
  let component: ProjectForm;
  let fixture: ComponentFixture<ProjectForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectForm],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectForm);
    component = fixture.componentInstance;
  });

  it('is invalid when the name is empty', () => {
    component.form.controls.name.setValue('');

    expect(component.form.invalid).toBe(true);
    expect(component.form.controls.name.hasError('required')).toBe(true);
  });

  it('is invalid when the name is only spaces', () => {
    component.form.controls.name.setValue('   ');

    expect(component.form.invalid).toBe(true);
  });

  it('is invalid when the name is longer than 100 characters', () => {
    component.form.controls.name.setValue('a'.repeat(101));

    expect(component.form.invalid).toBe(true);
    expect(component.form.controls.name.hasError('maxlength')).toBe(true);
  });

  it('is valid with a normal name', () => {
    component.form.controls.name.setValue('Website');

    expect(component.form.valid).toBe(true);
  });
});
