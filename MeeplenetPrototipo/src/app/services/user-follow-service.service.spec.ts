import { TestBed } from '@angular/core/testing';

import { UserFollowServiceService } from './user-follow-service.service';

describe('UserFollowServiceService', () => {
  let service: UserFollowServiceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserFollowServiceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
