import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';import { CommonModule } from '@angular/common';
import { UserService } from '../../services/user.service'; 
import { SocialAuthService, SocialUser, GoogleLoginProvider } from '@abacritt/angularx-social-login';
import { GoogleSigninButtonModule } from '@abacritt/angularx-social-login';
import { User } from '../../models/user';  

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CommonModule,
    GoogleSigninButtonModule,
    RouterLink
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  // Component variables
  errorMessage: string = '';
  isLoading: boolean = false;
  googleLoading: boolean = false;
  // FormGroup to login
  loginForm: FormGroup;

  // Componen constructor
  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: SocialAuthService,
    private userService: UserService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });

    this.authService.authState.subscribe((user: SocialUser) => {
      if (user) {
        this.handleGoogleLogin(user);
      }
    });
  }

  /**
   * It performs the validations of the login form and 
   * sends the data to the server to login.
   */
  onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      const { email, password } = this.loginForm.value;

      // Usa el UserService como en tu versión anterior
      this.userService.login(email, password).subscribe({
        next: (user) => {
          this.isLoading = false;
          this.handleLoginSuccess(user);
        },
        error: (err) => {
          this.isLoading = false;
          this.errorMessage = err.error?.message || 'Error en el login.';
        }
      });
    } else {
      this.errorMessage = 'Por favor completa el formulario correctamente.';
    }
  }

/**
 * Initiates the Google authentication process.
 */
  signInWithGoogle(): void {
    this.googleLoading = true;
    this.authService.signIn(GoogleLoginProvider.PROVIDER_ID);
  }

/**
 * Handles the Google login response and authenticates with the backend.
 * @param googleUser The user object returned by Google.
 */
  private handleGoogleLogin(googleUser: SocialUser): void {
    this.googleLoading = true;
    
    this.userService.googleLogin(googleUser.idToken).subscribe({
      next: (user) => {
        this.googleLoading = false;
        this.handleLoginSuccess(user);
      },
      error: (err) => {
        this.googleLoading = false;
        this.errorMessage = err.error?.message || 'Error al autenticar con Google.';
      }
    });
  }

/**
 * Processes a successful login and redirects to the user's profile.
 * @param user The authenticated user object from the backend.
 */
  private handleLoginSuccess(user: User): void {
    if (!user?.id) {
      this.errorMessage = 'No se pudo obtener la información del usuario.';
      return;
    }

    this.router.navigate(['/miPerfil/' + user.id]).then(() => {
      window.location.reload();
    });
  }
}