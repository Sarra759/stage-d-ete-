import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminFormationDetailsComponent } from './AdminFormationDetailsComponent';

describe('FormationDetailsComponent', () => {
  let component: AdminFormationDetailsComponent;
  let fixture: ComponentFixture<AdminFormationDetailsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AdminFormationDetailsComponent]
    });
    fixture = TestBed.createComponent(AdminFormationDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
