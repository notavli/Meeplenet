import { Component, OnInit } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { NavbarloggedComponent } from "./components/layouts/navbarlogged/navbarlogged.component";
import { NavbarAdminComponent } from "./components/admin-components/navbar-admin/navbar-admin.component";
import { NavbarComponent } from "./components/layouts/navbar/navbar.component";
import { UserService } from './services/user.service';
import { Subscription } from 'rxjs';
import { ChatMenuComponent } from "./components/layouts/user-chat/chat-menu/chat-menu.component";
import { ChangeDetectorRef } from '@angular/core';
import { FooterComponent } from "./components/footer/footer.component";

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    NavbarloggedComponent,
    NavbarAdminComponent,
    NavbarComponent,
    ChatMenuComponent,
    FooterComponent
],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  title = 'MeeplenetPrototipo';
  isLogged: boolean = false;
  private userSubscription!: Subscription;

  constructor(
    private userService: UserService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('INICIANDO APP');

    // Restaura sesión del usuario desde localStorage, si existe
    if (!this.userService.currentUser$) {
      this.userService.restoreSession();
    }
    // Escuchamos cambios de usuario para actualizar el navbar
    this.userSubscription = this.userService.currentUser$.subscribe(user => {
      this.isLogged = !!user;
      this.cdr.detectChanges(); // Asegura actualización en la vista
      console.log('Usuario logueado:', this.isLogged);
    });
  }

  handleLogout() {
    this.userService.logout().subscribe(() => {
      this.isLogged = false;
      this.router.navigate(['/login']);
      alert('Logout exitoso');
    });
  }
  
  ngOnDestroy(): void {
    if (this.userSubscription) {
      this.isLogged = false;
      this.userSubscription.unsubscribe();
    }
  }
}
