import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserProfileTop3Component } from './user-profile-top3.component';

describe('UserProfileTop3Component', () => {
  let component: UserProfileTop3Component;
  let fixture: ComponentFixture<UserProfileTop3Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserProfileTop3Component]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserProfileTop3Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
