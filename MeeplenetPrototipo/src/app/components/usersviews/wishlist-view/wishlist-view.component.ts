// Authors: Daniel Martinez, Ahsan Shabbir, Emiliano Carrizo

import { Component, OnInit } from '@angular/core';
import { NgxPaginationModule } from 'ngx-pagination';
import { WishlistService } from '../../../services/wishlist.service';
import { Game } from '../../../models/game';
import { GamesSuggestionsComponent } from "../games-suggestions/games-suggestions.component";
import { RouterLink } from '@angular/router';
import { LoadingComponent } from '../../layouts/loading/loading.component';
import { User } from '../../../models/user';
import { UserService } from '../../../services/user.service';
import { PageTitleComponent } from "../../layouts/page-title/page-title.component";
import { EmptyGamesComponent } from "../../layouts/empty-games/empty-games.component";
import { BuscadorGamesComponent } from "../../admin-components/buscador-games/buscador-games.component";

@Component({
  selector: 'app-wishlist-view',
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
  templateUrl: './wishlist-view.component.html',
  styleUrl: './wishlist-view.component.css'
})
export class WishlistViewComponent implements OnInit{
    //Component variables
    isLoading = true;
    currentPage: number = 1;
    itemsPerPage: number = 12;
    currentUser: User | null = null;
    wishlist: Game[] = [];
  
    //Component constructor
    constructor(
      private userService: UserService,
      private wishlistService: WishlistService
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
    * Load the game wishlist of the current user
    */
    loadGames() {
      this.wishlistService.getUserWishlist(this.currentUser?.id).subscribe({
        next: (games) => {
          this.wishlist = games;
          console.log('Deseados',this.wishlist)
          this.isLoading = false;
        },
        error: (err) => console.error('Se produjo un error', err),
        complete: () => console.log('Colección cargada con exito'),
      });
    }
}
