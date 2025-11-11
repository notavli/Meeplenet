import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BuscadorUsersComponent } from './buscador-users.component';

describe('BuscadorUsersComponent', () => {
  let component: BuscadorUsersComponent;
  let fixture: ComponentFixture<BuscadorUsersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BuscadorUsersComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BuscadorUsersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
