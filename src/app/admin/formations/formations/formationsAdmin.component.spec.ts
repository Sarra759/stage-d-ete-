import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormationsAdminComponent } from './formationsAdmin.component';

describe('FormationsComponent', () => {
  let component: FormationsAdminComponent;
  let fixture: ComponentFixture<FormationsAdminComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [FormationsAdminComponent]
    });
    fixture = TestBed.createComponent(FormationsAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
