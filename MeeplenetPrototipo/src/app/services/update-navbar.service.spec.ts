import { TestBed } from '@angular/core/testing';

import { UpdateNavbarService } from './update-navbar.service';

describe('UpdateNavbarService', () => {
  let service: UpdateNavbarService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UpdateNavbarService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
