import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserFollowsListComponent } from './user-follows-list.component';

describe('UserFollowsListComponent', () => {
  let component: UserFollowsListComponent;
  let fixture: ComponentFixture<UserFollowsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserFollowsListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserFollowsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
