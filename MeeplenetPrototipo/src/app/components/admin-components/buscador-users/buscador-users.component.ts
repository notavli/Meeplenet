import { Component } from '@angular/core';
import { UserService } from '../../../services/user.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

//BUSCADOR-USERS

// Component for administrators to search for users in the database
// the results are displayed in a list, and a user can be selected


@Component({
  selector: 'app-buscador-users',
  standalone: true,
  imports: [CommonModule, FormsModule,RouterLink],
  templateUrl: './buscador-users.component.html',
  styleUrl: './buscador-users.component.css'
})
export class BuscadorUsersComponent {
  
  searchTerm: string = '';
  searchResults: any[] = [];
  allUsers: any[] = [];
  loading: boolean = false;
  searchPerformed: boolean = false;

  constructor(
    private userService: UserService,
  ) {}

  //load all users when the component is initialized
  ngOnInit(): void {
    this.loadAllUsers();
  }

//load all users from the service and store them locally
  loadAllUsers(): void {
    this.loading = true;
    this.userService.getUsers().subscribe({
      next: (data) => {
        this.allUsers = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar los Usuarios:', error);
        this.loading = false;
      }
    });
  }

  //search for users based on the search term
  searchUsers(): void {
    if (this.searchTerm.trim() === '') {
      this.searchResults = [];
      this.searchPerformed = false;
      return;
    }
    this.loading = true;
    this.searchPerformed = true;
  
    // search by name
    setTimeout(() => {
      const term = this.searchTerm.toLowerCase();
      this.searchResults = this.allUsers.filter(user => 
        user.username.toLowerCase().includes(term)
      );
      
      // limit results to top 5 matches
      this.searchResults = this.searchResults.slice(0, 5);
  
      this.loading = false;
    }, 300);
  }





  
}
