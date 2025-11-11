// Authors: Daniel Martinez, Ahsan Shabbir, Emiliano Carrizo

import {
  AfterViewChecked,
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnDestroy,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { ChatContactListComponent } from '../chat-contact-list/chat-contact-list.component';
import { ChatConversationComponent } from '../chat-conversation/chat-conversation.component';
import { User } from '../../../../models/user';
import { ChatService } from '../../../../services/chat.service';
import { interval, Subject, Subscription } from 'rxjs';
import { switchMap, takeUntil } from 'rxjs/operators';
import { NgClass } from '@angular/common';
import { LatestChatsComponent } from '../latest-chats/latest-chats.component';
import { NotificationService } from '../../../../services/notification.service';
import { UserService } from '../../../../services/user.service';

@Component({
  selector: 'app-chat-menu',
  standalone: true,
  imports: [
    ChatContactListComponent,
    ChatConversationComponent,
    NgClass,
    LatestChatsComponent,
  ],
  templateUrl: './chat-menu.component.html',
  styleUrl: './chat-menu.component.css',
})
export class ChatMenuComponent implements OnInit, OnDestroy, AfterViewChecked, AfterViewInit {
  // Component variables
  currentUser: User | null = null;
  selectedUser: User | null = null;
  hide_chat: boolean = true;
  isExpanded = signal(false);
  switchOption: boolean = true;
  @Input() onlineUsers: number[] = [];
  private destroy$ = new Subject<void>();
  @ViewChild('draggableBox') draggableBox!: ElementRef;
  isDragging = false;
  private offset = { x: 0, y: 0 };
  actualPosition = { x: 24, y: 24 };
  resizeTimeout: any;
  private hasBeenPositioned = false;

  // Component constructor
  constructor(
    private chatService: ChatService,
    private userService: UserService,
    private notificationService: NotificationService
  ) {}

  /**
   * Sets up event listeners and subscribes to online user updates on init.
   */
  ngOnInit() {
    
    window.addEventListener('resize', this.onResizeEnd);
    window.addEventListener('scroll', this.onScroll);
    this.chatService.onlineUsers$
      .pipe(takeUntil(this.destroy$))
      .subscribe((users) => {
        console.log('Usuarios online actualizados:', users);
        this.onlineUsers = users;
      });
  }

  ngAfterViewInit(): void {
    this.subscriptions.add(
      this.userService.currentUser$.subscribe((user) => {
        this.currentUser = user;
        if (user) {
          this.loadUnreadCount();
          this.startPolling();
        }
      })
    );
  }

  /**
   * Positions the chat box if it hasn’t been positioned yet after view check.
   */
  ngAfterViewChecked() {
    if (
      !this.hide_chat &&
      !this.isExpanded() &&
      this.draggableBox &&
      !this.hasBeenPositioned
    ) {
      this.resetToBottomRight();
      this.hasBeenPositioned = true;
    }
  }

  /**
   * Checks whether a given user is currently online.
   */
  isOnline(userId: number): boolean {
    return this.onlineUsers.includes(userId);
  }

  /**
   * Toggles visibility of the chat box and resets position if shown.
   */
  hideChat() {
    this.hide_chat = !this.hide_chat;
    this.hasBeenPositioned = false;

    // Si ahora es visible, volver a la posición inicial
    if (!this.hide_chat) {
      setTimeout(() => this.resetToBottomRight(), 0);
    }
  }

  /**
   * Shows the follows view and resets selected user.
   */
  showFollows(): boolean {
    this.selectedUser = null;
    return (this.switchOption = false);
  }

  /**
   * Shows the chat list view and resets selected user.
   */
  showChats(): boolean {
    this.selectedUser = null;
    return (this.switchOption = true);
  }

  /**
   * Sets the currently selected user in the chat.
   */
  onSelectedUser(user: User) {
    this.selectedUser = user;
  }

  /**
   * Expands the chat box to full screen and resets its position.
   */
  toggleExpand() {
    this.isExpanded.set(true);
    if (this.isExpanded()) {
      const el = this.draggableBox.nativeElement as HTMLElement;
      el.style.top = '0px'; // Reseteamos el desplazamiento
      el.style.left = '0px'; // Reseteamos el desplazamiento
      el.style.transform = 'none'; // Reseteamos cualquier desplazamiento transformado
    }
  }

  /**
   * Minimizes the chat box and repositions it to the bottom right.
   */
  toggleMinimize() {
    this.isExpanded.set(false);
    setTimeout(() => this.resetToBottomRight(), 0);
  }

  /**
   * Cleans up subscriptions and removes scroll listener on destroy.
   */
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    this.subscriptions.unsubscribe();
    window.removeEventListener('scroll', this.onScroll);
  }

  /**
   * Begins dragging the chat box unless a form element is targeted.
   */
  startDrag(event: MouseEvent) {
    const target = event.target as HTMLElement;

    if (
      target.closest('input') ||
      target.closest('textarea') ||
      target.closest('[contenteditable="true"]')
    ) {
      return;
    }

    event.preventDefault();
    this.isDragging = true;

    const box = this.draggableBox.nativeElement as HTMLElement;
    const rect = box.getBoundingClientRect();

    this.offset = {
      x: event.clientX - box.offsetLeft,
      y: event.clientY - box.offsetTop,
    };

    document.body.style.overflowX = 'hidden';
    document.addEventListener('mousemove', this.onMouseMove);
    document.addEventListener('mouseup', this.stopDrag);
  }

  /**
   * Moves the chat box during dragging based on mouse position.
   */
  onMouseMove = (event: MouseEvent) => {
    if (!this.isDragging) return;

    const box = this.draggableBox.nativeElement as HTMLElement;

    const newLeft = event.clientX - this.offset.x;
    const newTop = event.clientY - this.offset.y;

    box.style.left = `${newLeft}px`;
    box.style.top = `${newTop}px`;
  };

  /**
   * Debounces the resize event and resets chat box position.
   */
  onResizeEnd = () => {
    clearTimeout(this.resizeTimeout);
    this.resizeTimeout = setTimeout(() => {
      this.resetToBottomRight();
    }, 300);
  };

  /**
   * Returns CSS classes for the chat box based on its current state.
   */
  getChatBoxClasses(): string {
    if (this.isExpanded()) {
      return 'fixed top-0 left-0 w-full h-full p-2 bg-[#478B85]-800/90 rounded-md z-[9999] cursor-default';
    } else if (this.isDragging) {
      return 'absolute h-[350px] w-[400px] p-2 bg-[#478B85]-800/90 rounded-md z-[9999] cursor-grabbing';
    } else {
      return 'absolute h-[350px] w-[400px] p-2 bg-[#478B85]-800/90 rounded-md z-[9999] cursor-grab';
    }
  }

  /**
   * Stops dragging and restores chat box position if out of bounds.
   */
  stopDrag = () => {
    if (this.isExpanded()) return;
    this.isDragging = false;
    document.removeEventListener('mousemove', this.onMouseMove);
    document.removeEventListener('mouseup', this.stopDrag);

    const box = this.draggableBox.nativeElement as HTMLElement;
    const boxRect = box.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const outOfBounds =
      boxRect.right < 0 ||
      boxRect.bottom < 0 ||
      boxRect.left > viewportWidth ||
      boxRect.top > viewportHeight;

    if (outOfBounds) {
      this.resetToBottomRight();
    } else {
      this.actualPosition = {
        x: window.innerWidth - boxRect.right,
        y: window.innerHeight - boxRect.bottom,
      };
    }
  };

  /**
   * Resets the chat box position when the page is scrolled (if not expanded).
   */
  onScroll = () => {
    if (!this.isExpanded()) {
      this.resetToBottomRight();
    }
  };

  /**
   * Positions the chat box to the bottom right corner of the screen.
   */
  private resetToBottomRight() {
    if (this.draggableBox) {
      const box = this.draggableBox.nativeElement as HTMLElement;
      const bottomOffset = 24;
      const rightOffset = 24;

      const scrollX = window.scrollX;
      const scrollY = window.scrollY;

      const newLeft =
        window.innerWidth - box.offsetWidth - rightOffset + scrollX;
      const newTop =
        window.innerHeight - box.offsetHeight - bottomOffset + scrollY;

      box.style.left = `${newLeft}px`;
      box.style.top = `${newTop}px`;

      this.actualPosition = { x: rightOffset, y: bottomOffset };
    }
  }

  private subscriptions = new Subscription();
  unreadNotifications = 0;
  baseUrl: string = 'http://localhost:8000/';

  /**
   * Retrieves the current unread notifications count from the service.
   */
  loadUnreadCount(): void {
    this.subscriptions.add(
      this.notificationService.getUnreadCount().subscribe({
        next: (count) => {
          this.unreadNotifications = count;
        },
        error: (err) => console.error('Error al obtener conteo:', err),
      })
    );
  }

  /**
   * Starts polling the unread notifications count every 30 seconds.
   */
  startPolling(): void {
    this.subscriptions.add(
      interval(30000)
        .pipe(switchMap(() => this.notificationService.getUnreadCount()))
        .subscribe((count) => {
          this.unreadNotifications = count;
        })
    );
  }
}


