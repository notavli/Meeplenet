import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LatestChatsComponent } from './latest-chats.component';

describe('LatestChatsComponent', () => {
  let component: LatestChatsComponent;
  let fixture: ComponentFixture<LatestChatsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LatestChatsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LatestChatsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
