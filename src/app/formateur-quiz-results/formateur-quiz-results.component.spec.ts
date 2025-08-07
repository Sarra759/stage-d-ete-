import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormateurQuizResultsComponent } from './formateur-quiz-results.component';

describe('FormateurQuizResultsComponent', () => {
  let component: FormateurQuizResultsComponent;
  let fixture: ComponentFixture<FormateurQuizResultsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [FormateurQuizResultsComponent]
    });
    fixture = TestBed.createComponent(FormateurQuizResultsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
