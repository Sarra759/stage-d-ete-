import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyquizzesComponent } from './myquizzes.component';

describe('MyquizzesComponent', () => {
  let component: MyquizzesComponent;
  let fixture: ComponentFixture<MyquizzesComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MyquizzesComponent]
    });
    fixture = TestBed.createComponent(MyquizzesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
