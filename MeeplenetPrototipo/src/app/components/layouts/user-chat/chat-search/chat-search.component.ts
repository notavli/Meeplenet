// Authors: Daniel Martinez, Ahsan Shabbir, Emiliano Carrizo

import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  model,
  OnDestroy,
  OnInit,
  Output,
  QueryList,
  ViewChildren,
} from '@angular/core';
import { UserService } from '../../../../services/user.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { User } from '../../../../models/user';
import { ChatService } from '../../../../services/chat.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-chat-search',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat-search.component.html',
  styleUrl: './chat-search.component.css',
})
export class ChatSearchComponent implements OnInit, OnDestroy {
  // Components variables
  currentUser: User | null = null;
  searchTerm: string = '';
  searchResults: any[] = [];
  allUsers: any[] = [];
  @Input() onlineUsers: number[] = [];
  loading: boolean = false;
  searchPerformed: boolean = false;
  @Output() selectedUser = new EventEmitter<User>();
  isExpanded = model<boolean>();
  private destroy$ = new Subject<void>();
  selectedIndex: number = -1;
  @ViewChildren('item') resultItems!: QueryList<ElementRef>;

  // Component contructor
  constructor(
    private userService: UserService,
    private chatService: ChatService
  ) {}

  /**
   * Retrieves the current user, loads all other users excluding the current one,
   * subscribes to the list of online users, and keeps it updated.
   */
  ngOnInit(): void {
    this.userService.currentUser$.subscribe({
      next: (data) => {
        this.currentUser = data;
      },
      error: (err) => console.error('Error al cargar el usuario: ', err),
    });
    this.loadAllUsers();
    this.chatService.onlineUsers$
      .pipe(takeUntil(this.destroy$))
      .subscribe((users) => {
        console.log('Usuarios online actualizados:', users);
        this.onlineUsers = users;
      });
  }

  /**
   * Loads all users from the server and filters out the current user.
   * Updates the loading state accordingly.
   */
  loadAllUsers(): void {
    this.loading = true;
    this.userService.getUsers().subscribe({
      next: (data) => {
        this.allUsers = data;
        this.allUsers = data.filter((user) => user.id !== this.currentUser?.id);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar los Usuarios:', error);
        this.loading = false;
      },
    });
  }

  /**
   * Performs a local search among all users based on the search term.
   * Updates the search results and limits them to the top 5 matches.
   */
  searchUsers(): void {
    if (this.searchTerm.trim() === '') {
      this.searchResults = [];
      this.searchPerformed = false;
      return;
    }
    this.loading = true;
    this.searchPerformed = true;

    // Búsqueda local solo por nombre
    setTimeout(() => {
      const term = this.searchTerm.toLowerCase();
      this.searchResults = this.allUsers.filter((user) =>
        user.username.toLowerCase().includes(term)
      );

      // Limitar los resultados a los primeros 10 juegos
      this.searchResults = this.searchResults.slice(0, 5);

      this.loading = false;
    }, 300);
  }

  /**
   * Emits the selected user through an Output event for use by parent components.
   * @param user - The selected user
   */
  selected(user: User): void {
    console.log('Seleccionado:', user);
    this.selectedUser.emit(user);
  }

  /**
   * Checks if a given user is currently online.
   * @param userId - The ID of the user to check
   * @returns true if the user is online, false otherwise
   */
  isOnline(userId: number): boolean {
    return this.onlineUsers.includes(userId);
  }

  /**
   * Cleans up subscriptions and resources on component destruction.
   */
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Handles arrow key navigation through the search result items.
   * Supports focus movement and return to input field.
   */
  handleKeyDown(event: KeyboardEvent): void {
    const items = this.resultItems.toArray();

    if (event.key === 'ArrowDown') {
      event.preventDefault();

      if (this.selectedIndex < items.length - 1) {
        this.selectedIndex++;

        setTimeout(() => {
          items[this.selectedIndex]?.nativeElement.focus();
        }, 0);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();

      if (this.selectedIndex > 0) {
        this.selectedIndex--;

        setTimeout(() => {
          items[this.selectedIndex]?.nativeElement.focus();
        }, 0);
      } else {
        // Opcional: si sube desde el primer elemento, volver al input
        this.selectedIndex = -1;
        (event.target as HTMLElement).blur();
        setTimeout(() => {
          const input = document.querySelector(
            'input[type="text"]'
          ) as HTMLElement;
          input?.focus();
        }, 0);
      }
    }
  }

  /**
   * Sets the currently selected index in the result list.
   */
  setSelectedIndex(index: number) {
    this.selectedIndex = index;
  }
}
