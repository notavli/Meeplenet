import { Component, OnInit } from '@angular/core';
import { GameService } from '../../../services/game.service';
import { RouterLink,Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { BuscadorGamesComponent } from "../buscador-games/buscador-games.component";
import { CommonModule } from '@angular/common';
import { LoadingComponent } from '../../layouts/loading/loading.component';
import { UserService } from '../../../services/user.service';

// Component to list games
// This component allows administrators to view the list of existing games in the database,
// delete an existing game, or access the edit view of an existing game.


@Component({
  selector: 'app-game-list',
  standalone: true,
  imports: [RouterLink, FormsModule, BuscadorGamesComponent,CommonModule,LoadingComponent],
  templateUrl: './game-list.component.html',
  styleUrl: './game-list.component.css'
})
export class GameListComponent implements OnInit {
  isLoading: boolean = true; 

  games: any[] = [];        // Lista completa de juegos
  filteredGames: any[] = []; // Lista filtrada
  searchTerm: string = '';  // Término de búsqueda

constructor(public gameService: GameService, public userService: UserService,
  private router: Router) { 
   
}
  ngOnInit(): void {
    if (!this.userService.isLoggedIn()) {
      this.router.navigate(['/login']); // Redirigir si no está logueado
      return;
    }
    this.getGames()
  }

  getGames() {
   this.gameService.getGames().subscribe({
    next:(data)=>{
      console.log(data);
      this.gameService.games = data;
      this.isLoading = false; // Ocultar loading cuando los datos están listos

    },
    error:(e)=>{
      console.log(e);
      this.isLoading = false; // Ocultar loading cuando los datos están listos

    } 
   });
  }


  deleteGame(id: number) {
    this.gameService.deleteGame(id).subscribe({
      next: () => {
        // Después de eliminar, actualizamos la lista de juegos
        this.getGames();
      },
      error: (e) => {
        console.log('Error al eliminar el juego:', e);
      }
    });
  }
  

  confirmDelete(id: number) {
    if (confirm('¿Estás seguro de que quieres eliminar este juego?')) {
      this.deleteGame(id);
    }
  }

  filterGames(): void {
    this.filteredGames = this.games.filter(game =>
      game.name.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }


}
