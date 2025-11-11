import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnInit,
  QueryList,
  ViewChildren,
} from '@angular/core';
import { GameService } from '../../../services/game.service';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

//BUSCADOR-GAMES
// This component allows searching for games in the database,
// the results are displayed in a list, and a game can be selected
// to view more details about it (edit-game component).


@Component({
  selector: 'app-buscador-games',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './buscador-games.component.html',
  styleUrls: ['./buscador-games.component.css'],
})
export class BuscadorGamesComponent implements OnInit, AfterViewInit {
  // Component variables
  @Input() type!: 'admin' | 'user';
  searchTerm: string = '';
  searchResults: any[] = [];
  allGames: any[] = [];
  loading: boolean = false;
  searchPerformed: boolean = false;
  selectedIndex: number = -1;
  @ViewChildren('item') resultItems!: QueryList<ElementRef>;

  // Component constructor
  constructor(private gameService: GameService) {}

  /**
   * Initializes the component by loading all available games.
   */
  ngOnInit(): void {
    this.loadAllGames();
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
   * Fetches all games from the service and stores them locally.
   */
  loadAllGames(): void {
    this.loading = true;
    this.gameService.getGames().subscribe({
      next: (data) => {
        this.allGames = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar los juegos:', error);
        this.loading = false;
      },
    });
  }

  /**
   * Searches games by name using the entered search term.
   * Limits results to top 5 matches.
   */
  searchGames(): void {
    if (this.searchTerm.trim() === '') {
      this.searchResults = [];
      this.searchPerformed = false;
      return;
    }
    this.loading = true;
    this.searchPerformed = true;

    setTimeout(() => {
      const term = this.searchTerm.toLowerCase();
      this.searchResults = this.allGames.filter((game) =>
        game.name.toLowerCase().includes(term)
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
