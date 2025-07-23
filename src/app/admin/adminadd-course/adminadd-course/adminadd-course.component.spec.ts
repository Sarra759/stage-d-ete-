import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminaddCourseComponent } from './adminadd-course.component';

describe('AdminaddCourseComponent', () => {
  let component: AdminaddCourseComponent;
  let fixture: ComponentFixture<AdminaddCourseComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AdminaddCourseComponent]
    });
    fixture = TestBed.createComponent(AdminaddCourseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
