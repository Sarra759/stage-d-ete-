import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminaddformationComponent } from './adminaddformation.component';

describe('AdminaddformationComponent', () => {
  let component: AdminaddformationComponent;
  let fixture: ComponentFixture<AdminaddformationComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AdminaddformationComponent]
    });
    fixture = TestBed.createComponent(AdminaddformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
