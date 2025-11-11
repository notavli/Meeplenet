import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PasswordService } from '../../services/password.service';
import { ReactiveFormsModule } from '@angular/forms';


@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.css']
})
export class ResetPasswordComponent {
  resetForm: FormGroup;
  token: string = '';
  email: string = '';
  message: string = '';
  error: string = '';
  isLoading: boolean = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private passwordService: PasswordService
  ) {
    // Inicializa el formulario
    this.resetForm = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(8)]],
      password_confirmation: ['', Validators.required]
    }, { validator: this.checkPasswords });

    // Obtiene token y email de la URL
    this.route.queryParams.subscribe(params => {
      this.token = params['token'] || '';
      this.email = decodeURIComponent(params['email'] || '');
      
      if (!this.token || !this.email) {
        this.error = 'Enlace inválido. Por favor solicita un nuevo enlace de recuperación.';
      }
    });
  }

  // Validador personalizado para confirmar contraseñas
  checkPasswords(group: FormGroup) {
    const pass = group.get('password')?.value;
    const confirmPass = group.get('password_confirmation')?.value;
    return pass === confirmPass ? null : { notSame: true };
  }

  onSubmit() {
    if (this.resetForm.invalid || !this.token || !this.email) {
      this.error = 'Por favor completa todos los campos correctamente';
      return;
    }

    this.isLoading = true;
    this.error = '';
    this.message = '';

    const resetData = {
      token: this.token,
      email: this.email,
      password: this.resetForm.value.password,
      password_confirmation: this.resetForm.value.password_confirmation
    };

    this.passwordService.resetPassword(resetData).subscribe({
      next: (response: any) => {
        this.isLoading = false;
        this.message = response.message || 'Contraseña restablecida correctamente';
        setTimeout(() => this.router.navigate(['/login']), 3000);
      },
      error: (err) => {
        this.isLoading = false;
        this.error = err.error?.message || 
                     err.error?.errors?.password?.join(' ') || 
                     'Error al restablecer la contraseña';
      }
    });
  }
}