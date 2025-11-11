import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GamesSuggestionsComponent } from './games-suggestions.component';

describe('GamesSuggestionsComponent', () => {
  let component: GamesSuggestionsComponent;
  let fixture: ComponentFixture<GamesSuggestionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GamesSuggestionsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GamesSuggestionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
