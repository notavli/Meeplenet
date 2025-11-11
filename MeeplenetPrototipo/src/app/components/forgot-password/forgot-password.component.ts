import { Component } from '@angular/core';
import { PasswordService } from '../../services/password.service';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.css'
})
export class ForgotPasswordComponent {
  resetForm: FormGroup;
  message: string = '';
  error: string = '';
  isLoading: boolean = false;

  constructor(
    private fb: FormBuilder,
    private passwordService: PasswordService,
    private router: Router
  ) {
    this.resetForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  onSubmit() {
    if (this.resetForm.invalid) {
      this.error = 'Por favor ingresa un email válido';
      return;
    }

    this.isLoading = true;
    this.error = '';
    this.message = '';

    this.passwordService.requestReset(this.resetForm.value.email).subscribe({
      next: (response: any) => {
        this.isLoading = false;
        this.message = response.message || 'Se ha enviado un enlace de recuperación a tu email';
        setTimeout(() => this.router.navigate(['/login']), 5000);
      },
      error: (err) => {
        this.isLoading = false;
        this.error = err.error?.message || 
                    err.error?.errors?.email?.join(' ') || 
                    'Error al enviar el enlace de recuperación';
      }
    });
  }
}
