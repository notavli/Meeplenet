// Authors: Daniel Martinez, Ahsan Shabbir, Emiliano Carrizo

import { Component, ViewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { NotificationsComponent } from "../layouts/notifications/notifications.component";

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, NotificationsComponent],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {
  // Component variables
  passwordMatch: boolean = false;
  isAdult: boolean = false;
  errorMessage: string = '';
@ViewChild(NotificationsComponent) modal!: NotificationsComponent;

  // Formgroup to register
  formregister = new FormGroup({
    username: new FormControl('', [Validators.required, Validators.minLength(5), Validators.pattern('[a-zA-Z ]*')]),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(8), Validators.pattern('[a-zA-Z0-9 ]*')]),
    repitpassword: new FormControl('', [Validators.required]),
    fechaNacimiento: new FormControl('', [Validators.required]),
  });

  // Componen constructor
  constructor(
    private userService: UserService,
    private router: Router
  ) {
    this.formregister.valueChanges.subscribe(() => {
      this.passwordMatchVerify();
      this.ageVerify();
    });
  }

  /**
   * It performs the validations of the registration form and 
   * sends the data to the server to create a new user.
   */
  onSubmit(): void {
   // Runs and verifies validations first
    this.passwordMatchVerify();
    this.ageVerify();
  
    // Check the updated status of the variables
    if (this.formregister.valid && this.passwordMatch && this.isAdult) {
      const userData = {
        username: this.formregister.value.username ?? '',
        email: this.formregister.value.email ?? '',
        password: this.formregister.value.password ?? '',
        birthday: new Date(this.formregister.value.fechaNacimiento!).toISOString().split('T')[0], // Converts to YYYY-MM-DD
        bio: '',
        avatar: ''
      };
  
      // console.log('Datos enviados:', JSON.stringify(userData, null, 2));
      this.userService.postUser(userData).subscribe({
        next: (response) => {
          // console.log('Registro exitoso:', response);
          // alert('¡Registro exitoso!');
          this.showModal('Registro exitoso', 'success');
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 1000);
        },
        error: (err) => {
          console.error('Error al registrar:', err);
  
          if (err.error?.errors) {
            const backendErrors = err.error.errors;
            let errorMessage = '';
  
            for (const field in backendErrors) {
              backendErrors[field].forEach((msg: string) => {
                errorMessage += `- ${msg}\n`;
              });
            }
  
            this.errorMessage = errorMessage.trim();
          } else {
            this.errorMessage = 'Ocurrió un error desconocido. Por favor, intenta nuevamente.';
          }
        }
      });
    } else {
      let mensaje = 'Por favor, completa todos los campos correctamente.\n';
      if (!this.passwordMatch) mensaje += '- Las contraseñas no coinciden.\n';
      if (!this.isAdult) mensaje += '- Debes ser mayor de edad para registrarte.\n';
  
      this.errorMessage = mensaje.trim();
    }
  }

  /**
   * Verify that the passwords match
   */
  passwordMatchVerify(): void {
    this.passwordMatch = this.formregister.value.password === this.formregister.value.repitpassword;
  }
  
  /**
   * Verifies that the user is of legal age
   * @returns the value of isAdult variable
   */
  ageVerify(): boolean {
    const fechaNacimiento = this.formregister.value.fechaNacimiento;
    
    if (!fechaNacimiento) {
      return this.isAdult = false;
    }
  
    // Conversión segura a Date
    const fechaNac = new Date(fechaNacimiento);
    const hoy = new Date();
    const edad = hoy.getFullYear() - fechaNac.getFullYear();
    
    return this.isAdult = edad >= 18;
  }

  showModal(message: string, type: 'success' | 'error' | 'info') {
    this.modal.show(message, type);
  }
}