import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute,Router,RouterLink} from '@angular/router';
import { UserService } from '../../../services/user.service';
import { LoadingComponent } from '../../layouts/loading/loading.component';

// Component to edit an existing user
// This component allows administrators to edit an existing user in the database
// through a form.
// The form includes fields such as name, email, date of birth, biography, and avatar.


@Component({
  selector: 'app-edit-user',
  standalone: true,
  imports: [ReactiveFormsModule,LoadingComponent],
  templateUrl: './edit-user.component.html',
  styleUrls: ['./edit-user.component.css']
})
export class EditUserComponent implements OnInit {
  isLoading: boolean = true; 
  baseUrl: string = 'http://localhost:8000/';

  selectedUser: any;
  id:FormControl;
  username:FormControl;
  email:FormControl;
  birthday:FormControl;
  bio:FormControl;
  avatar:FormControl;

  updateForm: FormGroup;

  constructor(private route: ActivatedRoute, public userService: UserService,    private router: Router
  ) {

    this.id = new FormControl('');
    this.username = new FormControl('');
    this.email = new FormControl('');
    this.birthday = new FormControl('');
    this.bio = new FormControl('');
    this.avatar = new FormControl('');

    // Crear el formulario
    this.updateForm = new FormGroup({
      id: new FormControl(''),
      username: new FormControl(''),
      email: new FormControl(''),
      birthday: new FormControl(''),
      bio: new FormControl(''),
      avatar: new FormControl(''),
    });

   
   }

  ngOnInit(): void {
    if (!this.userService.isLoggedIn()) {
      this.router.navigate(['/login']); // Redirigir si no está logueado
      return;
    }
    // Capturar el id de la URL y obtener el usuario
    const userId = this.route.snapshot.paramMap.get('id');
    if (userId) {
      this.getUser(+userId);  // Obtener el usuario por su id
    }

    // Crear el formulario
    this.updateForm = new FormGroup({
      id: new FormControl(''),
      username: new FormControl('', [
        Validators.required,
        Validators.maxLength(255),
        Validators.pattern(/^[a-zA-Z0-9_]+$/) // Solo letras, números y guion bajo
      ]),
      email: new FormControl('',[
        Validators.required,
        Validators.email,
        Validators.maxLength(255)
      ]),
      birthday: new FormControl('',[
        Validators.required
      ]),
      bio: new FormControl('',[
        Validators.maxLength(255) // Límite de 255 caracteres
      ]),
      avatar: new FormControl(''),
    });
  }

  getUser(id: number): void {
    this.userService.getUserById(id).subscribe({
      next: (data) => {
        this.selectedUser = data;  // Asignar los datos del usuario
        // Rellenar el formulario con los datos del usuario
        this.updateForm.patchValue({
          id: this.selectedUser.id,
          username: this.selectedUser.username,
          email: this.selectedUser.email,
          birthday: this.selectedUser.birthday,
          bio: this.selectedUser.bio,
          avatar: this.selectedUser.avatar
        });
        console.log('User data:', this.selectedUser);
        this.isLoading = false; // Ocultar loading cuando los datos están listos
      },
      error: (err) => {
        console.error('Error fetching user:', err);
        this.isLoading = false; // Ocultar loading si hay error
      }
    });
  }

  updateUser(): void {
    if (this.updateForm.valid) {
      console.log('Updating user:', this.updateForm.value);
      const userId = this.selectedUser.id;  // Obtener el ID del usuario
  
      // Llamar al servicio para actualizar el usuario
      this.userService.updateUser(userId, this.updateForm.value).subscribe({
        next: (data) => {
          window.alert("¡Usuario actualizado correctamente!");
        },
        error: (error) => {
          console.error('Error updating user:', error);
          // Verificar si el error es por email duplicado
          if (error.error.errors && error.error.errors.email) {
            window.alert(error.error.errors.email[0]);  // Mostrar mensaje de error específico para el email
          } else {
            window.alert("Hubo un error al actualizar el usuario.");
          }
        }
      });
    } else {
      console.log('Form is not valid');
    }
  }
  


  
}
