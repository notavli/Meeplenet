import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  ViewChildren,
  QueryList,
  AfterViewInit,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UserService } from '../../services/user.service';
import { User } from '../../models/user';

@Component({
  selector: 'app-buscador-users-profiles',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './buscador-users-profiles.component.html',
  styleUrl: './buscador-users-profiles.component.css',
})
export class BuscadorUsersProfilesComponent implements AfterViewInit {
  // Components variables
  currentUser: User | null = null;
  searchTerm: string = '';
  searchResults: any[] = [];
  allUsers: any[] = [];
  loading: boolean = false;
  searchPerformed: boolean = false;
  selectedIndex: number = -1;
  @ViewChildren('item') resultItems!: QueryList<ElementRef>;

  // Component constructor
  constructor(private userService: UserService) {}

  /**
   * Initializes the component by subscribing to the current user
   * and loading all other users.
   */
  ngOnInit(): void {
    this.userService.currentUser$.subscribe({
      next: (data) => {
        this.currentUser = data;
      },
      error: (err) => console.error('Error al cargar el usuario: ', err),
    });
    this.loadAllUsers();
  }

  /**
   * Resets the selected index when the list of result items changes.
   */
  ngAfterViewInit() {
    this.resultItems.changes.subscribe(() => {
      // Reseteamos el índice cuando cambian los resultados
      this.selectedIndex = -1;
    });
  }

  /**
   * Loads all users excluding the currently logged-in user.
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
   * Searches users by username based on the entered search term.
   * Limits results to top 5 matches.
   */
  searchUsers(): void {
    if (this.searchTerm.trim() === '') {
      this.searchResults = [];
      this.searchPerformed = false;
      this.selectedIndex = -1;
      return;
    }
    this.loading = true;
    this.searchPerformed = true;

    setTimeout(() => {
      const term = this.searchTerm.toLowerCase();
      this.searchResults = this.allUsers.filter((user) =>
        user.username.toLowerCase().includes(term)
      );
      this.searchResults = this.searchResults.slice(0, 5);
      this.loading = false;
      this.selectedIndex = -1;
    }, 300);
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
