import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OperatorAccessCalendarComponent } from './operator-access-calendar.component';

describe('OperatorAccessCalendarComponent', () => {
  let component: OperatorAccessCalendarComponent;
  let fixture: ComponentFixture<OperatorAccessCalendarComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [OperatorAccessCalendarComponent]
    });
    fixture = TestBed.createComponent(OperatorAccessCalendarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
