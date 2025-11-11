import { Component } from '@angular/core';
import { FormGroup, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { GameService } from '../../../services/game.service';
import { LoadingComponent } from '../../layouts/loading/loading.component';
import { Router,} from '@angular/router';
import { UserService } from '../../../services/user.service';


//component for administrators to create a game in the database

// the game is created using a form, and the data is sent to the backend

@Component({
  selector: 'app-create-game',
  standalone: true,
  imports: [ReactiveFormsModule,LoadingComponent],
  templateUrl: './create-game.component.html',
  styleUrl: './create-game.component.css'
})
export class CreateGameComponent {
  isLoading: boolean = true; 

  message: string = ''; // Mensaje de feedback

  gameForm: FormGroup;
  id: FormControl;
  name: FormControl;
  img: FormControl;
  min_player: FormControl;
  max_player: FormControl;
  playingtime: FormControl;
  rating: FormControl;
  category_id: FormControl;

  constructor(public gameService: GameService,public userService: UserService,private router: Router) {
    this.id = new FormControl('');
    this.name = new FormControl('', [Validators.required,Validators.maxLength(255)]);
    this.img = new FormControl('');
    this.min_player = new FormControl('', [Validators.required, Validators.min(1)]);
    this.max_player = new FormControl('', [Validators.required, Validators.min(1)]);
    this.playingtime = new FormControl('', [Validators.required, Validators.min(5)]);
    this.rating = new FormControl('', [Validators.required, Validators.min(0), Validators.max(10)]);
    this.category_id = new FormControl('');
    
    this.gameForm = new FormGroup({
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
  
  ngOnInit(): void {
    // Verificar autenticación
    if (!this.userService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    this.isLoading = false; // Ocultar loading después de verificar autenticación
  }

  postGame() {
    this.gameService.postGame(this.gameForm.value).subscribe({
      next: (data) => {
        console.log(data);
        this.message = "Game created successfully! 🎉";
        window.alert("Game added successfully!");
        this.gameForm.reset(); // Limpia el formulario
        this.isLoading = false; // Ocultar loading cuando los datos están listos
      },
      error: (error) => {
        console.error(error);
        if (error.error && error.error.errors) {
          const validationErrors = error.error.errors;
          const mensajes = Object.values(validationErrors).flat(); // Extrae los mensajes de error
          window.alert(mensajes.join('\n')); // Muestra los errores del backend
        } else {
          this.message = "Error creating the game. ❌";
          window.alert("There was an error adding the game.");
        }
        this.isLoading = false; // Ocultar loading cuando los datos están listos
      },
    });
  }
  


  
}









  
