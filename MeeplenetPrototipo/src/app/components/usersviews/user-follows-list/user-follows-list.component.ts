import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common'; // NgClass está aquí
import { UserFollowServiceService } from '../../../services/user-follow-service.service';
import { UserService } from '../../../services/user.service';
import * as CryptoJS from 'crypto-js';

@Component({
  selector: 'app-user-follows-list',
  templateUrl: './user-follows-list.component.html',
  styleUrls: ['./user-follows-list.component.css'],
  standalone: true,
  imports: [CommonModule,RouterLink] // Necesario para ngFor, ngIf, ngClass
})
export class UserFollowsListComponent implements OnInit {
  // Propiedades del usuario
  currentUser: any;
  currentUserId: number | null = null;
  selectedtUser: any; // Nota: posiblemente quieras cambiar el nombre a 'selectedUser'
  baseUrl: string = 'http://localhost:8000/'; // ✅ Definimos baseUrl aquí

  // Listas de seguidos y seguidores
  followed: any[] = [];
  followers: any[] = [];
  activeTab: 'followed' | 'followers' = 'followed';
  isLoading: boolean = true;

  private encryptionKey = 'TuClaveSecretaSegura123456789'; // Asegúrate de tener la misma clave en UserService

  constructor(
    private router: Router,
    private userFollowService: UserFollowServiceService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.loadCurrentUser(); // 🔐 Carga y desencripta el usuario si es necesario

    if (this.currentUserId) {
      this.loadFollowers();
      this.loadFollowing();
    }
  }

  // 🔐 Desencripta el usuario desde localStorage
  private loadCurrentUser(): void {
    const encryptedUser = localStorage.getItem('current_user');

    if (!encryptedUser) {
      console.warn('No hay usuario guardado');
      this.router.navigate(['/login']);
      return;
    }

    try {
      const bytes = CryptoJS.AES.decrypt(encryptedUser, this.encryptionKey);
      const decryptedData = bytes.toString(CryptoJS.enc.Utf8);

      if (!decryptedData) throw new Error('Datos vacíos después de desencriptar');

      this.currentUser = JSON.parse(decryptedData);
      this.currentUserId = this.currentUser.id;
      this.selectedtUser = this.currentUser; // Asignamos por defecto
    } catch (error) {
      console.error('Error al cargar el usuario:', error);
      localStorage.removeItem('current_user');
      this.router.navigate(['/login']);
    }
  }

  // 📋 Cargar usuarios que sigue
  private loadFollowing(): void {
    this.userFollowService.getFollowing(this.currentUserId!).subscribe({
      next: (data) => {
        this.followed = Array.isArray(data) ? data : [];
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error al cargar seguidos:', err);
        this.followed = [];
        this.isLoading = false;
      }
    });
  }

  // 👥 Cargar seguidores
  private loadFollowers(): void {
    this.userFollowService.getFollowers(this.currentUserId!).subscribe({
      next: (data) => {
        this.followers = Array.isArray(data) ? data : [];
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error al cargar seguidores:', err);
        this.followers = [];
        this.isLoading = false;
      }
    });
  }

  // 🧭 Cambiar pestaña entre "Seguidos" y "Seguidores"
  setActiveTab(tab: 'followed' | 'followers'): void {
    this.activeTab = tab;
  }

  // 👁️ Ver perfil
  viewProfile(userId: number): void {
    this.router.navigate(['/perfil', userId]);
  }

  // 🔄 Seguir/Dejar de seguir
  toggleFollow(user: any): void {
    if (!this.currentUserId || !user.id) return;

    if (user.isFollowing) {
      this.userFollowService.unfollowUser(user.id, this.currentUserId).subscribe(() => {
        user.isFollowing = false;
      });
    } else {
      this.userFollowService.followUser(user.id, this.currentUserId).subscribe(() => {
        user.isFollowing = true;
      });
    }
  }

  // 🏷️ Botón de texto según estado
  getFollowButtonText(user: any): string {
    if (!user.isFollowing) return 'Seguir';

    const meSigue = this.followers.some((f) => f.id === user.id);
    if (meSigue) return 'Seguir también';

    return 'Dejar de seguir';
  }
}