import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditFormationModalComponent } from './edit-formation-modal.component';

describe('EditFormationModalComponent', () => {
  let component: EditFormationModalComponent;
  let fixture: ComponentFixture<EditFormationModalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EditFormationModalComponent]
    });
    fixture = TestBed.createComponent(EditFormationModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
