import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HistoryadminComponent } from './historyadmin.component';

describe('HistoryadminComponent', () => {
  let component: HistoryadminComponent;
  let fixture: ComponentFixture<HistoryadminComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [HistoryadminComponent]
    });
    fixture = TestBed.createComponent(HistoryadminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
