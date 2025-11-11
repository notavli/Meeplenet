// Authors: Daniel Martinez, Ahsan Shabbir, Emiliano Carrizo

import { Component, OnInit } from '@angular/core';
import { FavouritesService } from '../../../services/favourites.service';
import { Game } from '../../../models/game';
import { NgxPaginationModule } from 'ngx-pagination';
import { GamesSuggestionsComponent } from "../games-suggestions/games-suggestions.component";
import { RouterLink } from '@angular/router';
import { LoadingComponent } from '../../layouts/loading/loading.component';
import { UserService } from '../../../services/user.service';
import { User } from '../../../models/user';
import { PageTitleComponent } from "../../layouts/page-title/page-title.component";
import { EmptyGamesComponent } from "../../layouts/empty-games/empty-games.component";
import { BuscadorGamesComponent } from "../../admin-components/buscador-games/buscador-games.component";

@Component({
  selector: 'app-favourites-view',
  standalone: true,
  imports: [
    NgxPaginationModule,
    GamesSuggestionsComponent,
    RouterLink,
    LoadingComponent,
    PageTitleComponent,
    EmptyGamesComponent,
    BuscadorGamesComponent
],
  templateUrl: './favourites-view.component.html',
  styleUrl: './favourites-view.component.css',
})
export class FavouritesViewComponent implements OnInit {
  //Component variables
  isLoading = true;
  currentPage: number = 1;
  itemsPerPage: number = 12;
  currentUser: User | null = null;
  favourites: Game[] = [];

  //Component constructor
  constructor(
    private userService: UserService,
    private favouritesService: FavouritesService
  ) {}

  /**
   * Get the current user when the component's init
   */
  ngOnInit(): void {
    this.userService.getCurrentUser$().subscribe({
      next: user => this.currentUser = user,
      error: err => console.error('Ocurrio un problema.', err)
    });
    this.loadGames();
  }

  /**
   * Load the game favourites of the current user
   */
  loadGames() {
    this.favouritesService.getUserFavourites(this.currentUser?.id).subscribe({
      next: (games) => {
        this.favourites = games;
        this.isLoading = false;
      },
      error: (err) => console.error('Se produjo un error', err),
      complete: () => console.log('Colección cargada con exito'),
    });
  }
}
