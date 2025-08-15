import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuizglobalComponent } from './quizglobal.component';

describe('QuizglobalComponent', () => {
  let component: QuizglobalComponent;
  let fixture: ComponentFixture<QuizglobalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [QuizglobalComponent]
    });
    fixture = TestBed.createComponent(QuizglobalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
