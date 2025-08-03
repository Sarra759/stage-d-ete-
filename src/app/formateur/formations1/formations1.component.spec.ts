import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Formations1Component } from './formations1.component';

describe('Formations1Component', () => {
  let component: Formations1Component;
  let fixture: ComponentFixture<Formations1Component>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [Formations1Component]
    });
    fixture = TestBed.createComponent(Formations1Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
