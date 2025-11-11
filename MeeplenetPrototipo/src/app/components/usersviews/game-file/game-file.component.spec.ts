import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GameFileComponent } from './game-file.component';

describe('GameFileComponent', () => {
  let component: GameFileComponent;
  let fixture: ComponentFixture<GameFileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GameFileComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GameFileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
