import { Component } from '@angular/core';
import { ActivatedRoute,Router } from '@angular/router';
import { GameService } from '../../../services/game.service';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LoadingComponent } from '../../layouts/loading/loading.component';
import { UserService } from '../../../services/user.service';

//component for administrators to edit a game in the database
// This component allows administrators to edit an existing game in the database
// through a form.
// The form includes fields such as name, image, minimum and maximum number of players,


@Component({
  selector: 'app-edit-game',
  standalone: true,
  imports: [CommonModule,ReactiveFormsModule,LoadingComponent],
  templateUrl: './edit-game.component.html',
  styleUrl: './edit-game.component.css'
})
export class EditGameComponent {
  isLoading: boolean = true; 

  updateForm: FormGroup;
    id: FormControl;
    name: FormControl;
    img: FormControl;
    min_player: FormControl;
    max_player: FormControl;
    playingtime: FormControl;
    rating: FormControl;
    category_id: FormControl;
  selectedGame: any; 

  constructor(private route: ActivatedRoute, public gameService: GameService, public userService: UserService,    private router: Router){

    this.id = new FormControl('',);
    this.name = new FormControl('',[Validators.required, Validators.maxLength(255)]);
    this.img = new FormControl('');
    this.min_player = new FormControl('',[Validators.required, Validators.min(1)]);
    this.max_player = new FormControl('',[Validators.required, Validators.min(1)]);
    this.playingtime = new FormControl('',[Validators.required, Validators.min(5)]);
    this.rating = new FormControl('',[Validators.required, Validators.min(0), Validators.max(10)]);
    this.category_id = new FormControl('');

    this.updateForm= new FormGroup({
      id: this.id,
      name: this.name,
      img: this.img,
      min_player: this.min_player,
      max_player: this.max_player,
      playingtime: this.playingtime,
      rating: this.rating,
      category_id: this.category_id
    });
  }


ngOnInit() {
  if (!this.userService.isLoggedIn()) {
    this.router.navigate(['/login']); // Redirigir si no está logueado
    return;
  }
  const id = this.route.snapshot.params['id'];
  this.getGame(id);  

}

getGame(id: number) {
  this.gameService.getGameById(id).subscribe({
    next: (data) => {
      this.selectedGame = data;
      // Actualizar los valores del formulario con los datos del juego
      this.updateForm.patchValue({
        id: this.selectedGame.id,
        name: this.selectedGame.name,
        img: this.selectedGame.img,
        min_player: this.selectedGame.min_player,
        max_player: this.selectedGame.max_player,
        playingtime: this.selectedGame.playingtime,
        rating: this.selectedGame.rating,
        category_id: this.selectedGame.category_id
      });
      this.isLoading = false; // Ocultar loading cuando los datos están listos

    },
    error: (error) => {
      console.error('Error fetching game:', error);
      this.isLoading = false; // Ocultar loading cuando los datos están listos
    }
    
  });
}

updateGame() {
  const gameId = this.selectedGame.id;

  this.gameService.updateGame(gameId, this.updateForm.value).subscribe({
    next: (data) => {
      window.alert("Juego actualizado correctamente.");
    },
    error: (error) => {
      console.error('Error updating game:', error);

      // Si Laravel devolvió errores de validación
      if (error.error && error.error.errors) {
        const validationErrors = error.error.errors;
        const mensajes = Object.values(validationErrors).flat(); // Extrae todos los mensajes
        // Muestra el primer mensaje, o todos si quieres
        window.alert(mensajes.join('\n'));
      } else {
        window.alert("Ocurrió un error al actualizar el juego.");
      }
    }
  });
}

  
} 
