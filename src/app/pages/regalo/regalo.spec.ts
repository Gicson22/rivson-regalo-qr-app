import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RegaloComponent } from './regalo';

describe('Regalo', () => {
  let component: RegaloComponent;
  let fixture: ComponentFixture<RegaloComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegaloComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RegaloComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
