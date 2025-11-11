import { Component } from '@angular/core';
import { FormGroup, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../../services/user.service';
import { CommonModule } from '@angular/common';
import { LoadingComponent } from '../../layouts/loading/loading.component';
import { Router } from '@angular/router';

//component for administrators to create a user in the database

// the user is created using a form, and the data is sent to the backend

@Component({
  selector: 'app-create-user',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, LoadingComponent],
  templateUrl: './create-user.component.html',
  styleUrls: ['./create-user.component.css']
})
export class CreateUserComponent {
  isLoading: boolean = true;

  message: string = ''; // Mensaje de feedback

  userForm: FormGroup;
  username: FormControl;
  email: FormControl;
  password: FormControl;
  birthday: FormControl;
  is_admin: FormControl;

  constructor(public userService: UserService, private router: Router) {
    this.username = new FormControl('', [
      Validators.required,
      Validators.maxLength(255),
      Validators.pattern(/^[a-zA-Z0-9_]+$/)
    ]);
    this.email = new FormControl('', [
      Validators.required,
      Validators.email,
      Validators.maxLength(255)
    ]);
    this.password = new FormControl('', [
      Validators.required,
      Validators.minLength(8)
    ]);
    this.birthday = new FormControl('', [Validators.required]);
    this.is_admin = new FormControl(false); // Nuevo control para is_admin

    this.userForm = new FormGroup({
      username: this.username,
      email: this.email,
      password: this.password,
      birthday: this.birthday,
      is_admin: this.is_admin, // Incluido en el FormGroup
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

  postUser() {
    this.isLoading = true;
    this.userService.postUser(this.userForm.value).subscribe({
      next: (data) => {
        console.log(data);
        this.message = "User created successfully! 🎉";
        window.alert("User added successfully!");
        this.userForm.reset({ is_admin: false }); // Resetea el formulario y mantiene el checkbox desmarcado
        this.isLoading = false;
      },
      error: (error) => {
        console.error("Validation errors:", error.error.errors);
        this.message = "Error creating the user. ❌";

        // Revisar si el error es por el email duplicado
        if (error.error.errors && error.error.errors.email) {
          window.alert(error.error.errors.email[0]);  // Mostrar mensaje de error específico para el email
        } else {
          window.alert("There was an error adding the user. Check the console.");
        }
        this.isLoading = false;
      },
    });
  }
}
