import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Vve } from '@/app/components/vve/vve';

describe('Vve', () => {
  let component: Vve;
  let fixture: ComponentFixture<Vve>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Vve]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Vve);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
