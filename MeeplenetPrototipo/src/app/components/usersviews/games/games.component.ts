import { Component, OnInit } from '@angular/core';
import { BuscadorGamesComponent } from "../../admin-components/buscador-games/buscador-games.component";
import { GamesSuggestionsComponent } from "../games-suggestions/games-suggestions.component";
import { GameService } from '../../../services/game.service';
import { Game } from '../../../models/game';
import { NgxPaginationModule } from 'ngx-pagination';
import { LoadingComponent } from "../../layouts/loading/loading.component";

@Component({
  selector: 'app-games',
  standalone: true,
  imports: [
    BuscadorGamesComponent,
    GamesSuggestionsComponent,
    NgxPaginationModule,
    LoadingComponent
],
  templateUrl: './games.component.html',
  styleUrl: './games.component.css'
})
export class GamesComponent implements OnInit{
  isLoading = true; 
  currentPage: number = 1;
  itemsPerPage: number = 12;
  games: Game[] = [];

  constructor (
    private gamesService: GameService
  ) {}

  ngOnInit(): void 
  {
    this.loadGames();
  }

  loadGames()
  {
    this.gamesService.getGames().subscribe({
      next: games => {
        this.games = games;
        this.isLoading = false;
      },
      error: err => console.error('Se produjo un error', err),
      complete: () => console.log('Juegos cargados con exito')
    })
  }

}
