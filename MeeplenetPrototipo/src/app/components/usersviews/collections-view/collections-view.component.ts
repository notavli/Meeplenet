// Authors: Daniel Martinez, Ahsan Shabbir, Emiliano Carrizo 

import { Component, OnInit } from '@angular/core';
import { Game } from '../../../models/game';
import { CollectionService } from '../../../services/collection.service';
import { NgxPaginationModule } from 'ngx-pagination';
import { GamesSuggestionsComponent } from '../games-suggestions/games-suggestions.component';
import { RouterLink } from '@angular/router';
import { LoadingComponent } from '../../layouts/loading/loading.component';
import { User } from '../../../models/user';
import { UserService } from '../../../services/user.service';
import { PageTitleComponent } from "../../layouts/page-title/page-title.component";
import { EmptyGamesComponent } from "../../layouts/empty-games/empty-games.component";
import { BuscadorGamesComponent } from "../../admin-components/buscador-games/buscador-games.component";

@Component({
  selector: 'app-collections-view',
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
  templateUrl: './collections-view.component.html',
  styleUrl: './collections-view.component.css',
})
export class CollectionsViewComponent implements OnInit {
  //Component variables
  isLoading = true;
  currentPage: number = 1;
  itemsPerPage: number = 12;
  currentUser: User | null = null;
  collection: Game[] = [];

  //Component constructor
  constructor(
    private userService: UserService,
    private collectionService: CollectionService,
  ) {}

  /**
   * Get the current user when the component's init
   */
  ngOnInit(): void {
    this.userService.getCurrentUser$().subscribe({
      next: user => this.currentUser = user,
      error: err => console.error('Ocurrio un problema.', err)
    });    this.loadGames();
  }

  /**
   * Load the game collection of the current user
   */
  loadGames() {
    this.collectionService.getUserCollection(this.currentUser?.id).subscribe({
      next: (games) => {
        this.collection = games;
        this.isLoading = false;
      },
      error: (err) => console.error('Se produjo un error', err),
      complete: () => console.log('Colección cargada con exito'),
    });
  }
}
