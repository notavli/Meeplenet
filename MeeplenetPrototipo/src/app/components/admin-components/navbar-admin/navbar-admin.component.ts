import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../services/user.service';
import { CommonModule } from '@angular/common';

// navBar for administrators
// This component allows administrators to view the navigation bar
// and access the different management sections of the admin page


@Component({
  selector: 'app-navbar-admin',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './navbar-admin.component.html',
  styleUrls: ['./navbar-admin.component.css']
})
export class NavbarAdminComponent implements OnInit {
  isAdmin: boolean = false;

  constructor(private userService: UserService) {}

  ngOnInit() {
    this.checkAdminStatus();
    
    // Verifica que currentUser$ esté correctamente implementado en tu UserService
    this.userService.currentUser$.subscribe(() => {
      this.checkAdminStatus();
    });
  }

  checkAdminStatus() {
    this.userService.checkAdminStatus().subscribe({
      next: (isAdmin) => {
        this.isAdmin = isAdmin;
      },
      error: (err) => {
        console.error('Error checking admin status:', err);
        this.isAdmin = false;
      }
    });
  }
}