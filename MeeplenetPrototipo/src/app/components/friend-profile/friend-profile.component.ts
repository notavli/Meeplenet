import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { switchMap, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { UserFollowServiceService } from '../../services/user-follow-service.service';
import { UserService } from '../../services/user.service';
import { User } from '../../models/user';
import { UserProfileTop3Component } from '../usersviews/user-profile-top3/user-profile-top3.component';
import { UserProfileFollowsComponent } from '../usersviews/user-profile-follows/user-profile-follows.component';
import { LoadingComponent } from '../layouts/loading/loading.component';
import * as CryptoJS from 'crypto-js'; // 🔐 Importamos CryptoJS

@Component({
  selector: 'app-friend-profile',
  standalone: true,
  imports: [
    CommonModule,
    UserProfileTop3Component,
    UserProfileFollowsComponent,
    LoadingComponent,
  ],
  templateUrl: './friend-profile.component.html',
  styleUrls: ['./friend-profile.component.css'],
})
export class FriendProfileComponent implements OnInit, OnChanges {

  baseUrl: string = 'http://localhost:8000/';

  selectedUser: any;
  currentUser!: User;
  currentUserId: any;
  isFollowing: boolean = false;
  followers: User[] = [];
  followed: User[] = [];
  loadedCount: number = 0;
  readonly TOTAL_COMPONENTS = 6;
  isLoading: boolean = true;
  @Input() optionTab: string = '';

  private encryptionKey = 'TuClaveSecretaSegura123456789'; // 🔑 Debe ser la misma que en UserService

  constructor(
    private route: ActivatedRoute,
    private userFollowsService: UserFollowServiceService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.loadCurrentUser(); // 🔐 Cargamos el usuario actual desde localStorage

    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const userId = params.get('id');
          if (userId) {
            return this.userService.getUserById(+userId);
          }
          return throwError(() => new Error('No user ID found'));
        }),
        catchError((err) => {
          console.error('Error fetching user:', err);
          return throwError(() => err);
        })
      )
      .subscribe({
        next: (data) => {
          this.selectedUser = data;
          this.handleLoadingComplete();
          this.loadFollowed(this.selectedUser.id).then(() => {
            this.loadFollowers(this.selectedUser.id);
            this.checkIfFollowing();
          });
        },
        error: (err) => {
          console.error('Error fetching user:', err);
        },
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.handleLoadingComplete();
  }

  // 🔐 Método para cargar y desencriptar el usuario actual
  private loadCurrentUser(): void {
    const storedEncryptedUser = localStorage.getItem('current_user');

    if (!storedEncryptedUser) {
      console.warn('No hay usuario guardado en localStorage');
      return;
    }

    try {
      const bytes = CryptoJS.AES.decrypt(storedEncryptedUser, this.encryptionKey);
      const decryptedData = bytes.toString(CryptoJS.enc.Utf8);

      if (!decryptedData) {
        throw new Error('Datos vacíos después de desencriptar');
      }

      this.currentUser = JSON.parse(decryptedData);
      this.currentUserId = this.currentUser.id;
    } catch (error) {
      console.error('Error al desencriptar o parsear el usuario:', error);
      localStorage.removeItem('current_user'); // Limpiamos datos corruptos
    }
  }

  checkIfFollowing() {
    if (this.currentUserId && this.selectedUser) {
      this.userFollowsService
        .isFollowingUser(this.selectedUser.id, this.currentUserId)
        .subscribe((response) => {
          this.isFollowing = response.isFollowing;
          this.selectedUser.isFollowing = response.isFollowing;
        });
    }
  }

  loadFollowers(userId: number): void {
    this.userFollowsService.getFollowers(userId).subscribe({
      next: (data) => {
        if (Array.isArray(data)) {
          this.followers = data.map((follower: any) => {
            const yaLoSigo = this.followed.some(
              (f: any) => f.id === follower.id
            );
            return {
              ...follower,
              isFollowing: yaLoSigo,
              hasBeenFollowed: yaLoSigo,
            };
          });
        } else {
          console.error('Se esperaba un array pero llegó:', data);
          this.followers = [];
        }
      },
      error: (err) => {
        console.log('Error al cargar a los seguidores: ', err);
        this.followers = [];
      },
      complete: () => {
        setTimeout(() => {
          this.isLoading = false;
        }, 300);
      },
    });
  }

  loadFollowed(userId: number): Promise<void> {
    return new Promise((resolve, reject) => {
      this.userFollowsService.getFollowing(userId).subscribe({
        next: (data) => {
          this.followed = Array.isArray(data)
            ? data.map((f: any) => ({
                ...f,
                isFollowing: true,
                hasBeenFollowed: true,
              }))
            : [];

          const yaSigueAlActual = this.followed.some(
            (f: any) => f.id === this.currentUserId
          );

          if (yaSigueAlActual) {
            this.isFollowing = true;
            this.selectedUser.isFollowing = true;
          }
        },
        error: (err) => {
          console.log('Error al cargar a los seguidos: ', err);
          reject(err);
        },
        complete: () => resolve(),
      });
    });
  }

  toggleFollow(user: any): void {
    if (this.currentUserId === undefined || user.id === undefined) return;

    if (user.isFollowing) {
      this.userFollowsService
        .unfollowUser(user.id, this.currentUserId)
        .subscribe({
          next: () => {
            user.isFollowing = false;

            if (user.id === this.selectedUser?.id) {
              this.isFollowing = false;
              this.selectedUser.isFollowing = false;
            }

            const follower = this.followers.find((f) => f.id === user.id);
            if (follower) follower.isFollowing = false;

            const followed = this.followed.find((f) => f.id === user.id);
            if (followed) followed.isFollowing = false;
          },
          error: (err) => console.log('Error al dejar de seguir: ', err),
        });
    } else {
      this.userFollowsService
        .followUser(user.id, this.currentUserId)
        .subscribe({
          next: () => {
            user.isFollowing = true;

            if (user.id === this.selectedUser?.id) {
              this.isFollowing = true;
              this.selectedUser.isFollowing = true;
            }

            const follower = this.followers.find((f) => f.id === user.id);
            if (follower) follower.isFollowing = true;

            const followed = this.followed.find((f) => f.id === user.id);
            if (followed) followed.isFollowing = true;
          },
          error: (err) => console.log('Error al seguir: ', err),
        });
    }
  }

  handleLoadingComplete() {
    this.loadedCount++;
    if (this.loadedCount >= this.TOTAL_COMPONENTS) {
      setTimeout(() => {
        this.isLoading = false;
      }, 500);
    }
  }

  hoverOption(tab: 'Amigos' | 'Sesiones' | 'Nada'): void {
    if (this.optionTab !== tab) this.optionTab = tab;
  }

  getFollowButtonText(): string {
    if (!this.selectedUser || !this.followed) return '';

    const meSigue = this.followed.some((f) => f.id === this.currentUserId);

    if (this.isFollowing) return 'Dejar de seguir';

    return meSigue ? 'Seguir también' : 'Seguir';
  }
}