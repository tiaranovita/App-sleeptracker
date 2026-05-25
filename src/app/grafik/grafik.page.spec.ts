import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GrafikPage } from './grafik.page';

describe('GrafikPage', () => {
  let component: GrafikPage;
  let fixture: ComponentFixture<GrafikPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(GrafikPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
