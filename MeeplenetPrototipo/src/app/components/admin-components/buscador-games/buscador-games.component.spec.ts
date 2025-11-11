import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BuscadorGamesComponent } from './buscador-games.component';

describe('BuscadorGamesComponent', () => {
  let component: BuscadorGamesComponent;
  let fixture: ComponentFixture<BuscadorGamesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BuscadorGamesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BuscadorGamesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
