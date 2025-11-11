import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BuscadorUsersProfilesComponent } from './buscador-users-profiles.component';

describe('BuscadorUsersProfilesComponent', () => {
  let component: BuscadorUsersProfilesComponent;
  let fixture: ComponentFixture<BuscadorUsersProfilesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BuscadorUsersProfilesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BuscadorUsersProfilesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
