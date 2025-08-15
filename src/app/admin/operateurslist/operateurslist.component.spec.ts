import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OperateurslistComponent } from './operateurslist.component';

describe('OperateurslistComponent', () => {
  let component: OperateurslistComponent;
  let fixture: ComponentFixture<OperateurslistComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [OperateurslistComponent]
    });
    fixture = TestBed.createComponent(OperateurslistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
