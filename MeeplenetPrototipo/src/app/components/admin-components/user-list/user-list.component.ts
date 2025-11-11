import { Component, OnInit } from '@angular/core';
import { UserService } from '../../../services/user.service';
import { RouterLink, Router } from '@angular/router';
import { BuscadorUsersComponent } from "../buscador-users/buscador-users.component";
import { LoadingComponent } from '../../layouts/loading/loading.component';


// Componente para listar los usuarios
// Este componente permite a los administradores ver la lista de los usuarios existentes en la base de datos
// y eliminar un usuario existente o acceder a la vista de edición de un usuario existente.

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [RouterLink, BuscadorUsersComponent,LoadingComponent ],
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.css']
})

export class UserListComponent implements OnInit {
  isLoading: boolean = true; 
  baseUrl: string = 'http://localhost:8000/';

  constructor(
    public userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Verificar autenticación antes de cargar los usuarios
    if (!this.userService.isLoggedIn()) {
      this.router.navigate(['/login']); // Redirigir si no está logueado
      return;
    }
    
    this.getUsers();
  }

  getUsers() {
    this.userService.getUsers().subscribe({
      next: (data) => {
        console.log(data);
        this.userService.users = data;
        this.isLoading = false; // Ocultar loading cuando los datos están listos
      },
      error: (e) => {
        console.log(e);
        this.isLoading = false; // Ocultar loading si hay error
      } 
    });
  }

  deleteUser(id: number) {
    this.userService.deleteUser(id).subscribe({
      next: () => {
        this.getUsers(); // Recargar la lista después de eliminar
      },
      error: (e) => {
        console.log('Error al eliminar el usuario:', e);
      }
    });
  }

  confirmDelete(id: number) {
    if (confirm('¿Estás seguro de que quieres eliminar este Usuario?')) {
      this.deleteUser(id);
    }
  }
}