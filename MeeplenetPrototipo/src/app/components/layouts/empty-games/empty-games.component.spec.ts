import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmptyGamesComponent } from './empty-games.component';

describe('EmptyGamesComponent', () => {
  let component: EmptyGamesComponent;
  let fixture: ComponentFixture<EmptyGamesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmptyGamesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmptyGamesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
