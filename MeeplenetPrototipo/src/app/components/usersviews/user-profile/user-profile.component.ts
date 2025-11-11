import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule, NgClass } from '@angular/common';
import { UserProfileTop3Component } from "../user-profile-top3/user-profile-top3.component";
import { LoadingComponent } from "../../layouts/loading/loading.component";
import { UserProfileFollowsComponent } from "../user-profile-follows/user-profile-follows.component";
import { UserService } from '../../../services/user.service';
import { switchMap, throwError, catchError, Observable, combineLatest, finalize } from 'rxjs';
import { User } from '../../../models/user';
import { UpdateNavbarService } from '../../../services/update-navbar.service';
import { ChatService } from '../../../services/chat.service';
import { UserFollowServiceService } from '../../../services/user-follow-service.service';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    UserProfileTop3Component,
    LoadingComponent,
    UserProfileFollowsComponent,
    NgClass
],
  templateUrl: './user-profile.component.html',
  styleUrl: './user-profile.component.css'
})
export class UserProfileComponent implements OnInit {
  currentUserId: any;
  currentUser: any;
  isLoading: boolean = true; 
  readonly TOTAL_COMPONENTS = 6; 
  loadedCount = 0;
  public currentUser$!: Observable<User | null>;
  isLogged: boolean = false;
  followers: User[] = [];
  followed: User[] = [];
  optionTab!: 'Amigos' | 'Sesiones' | 'Nada';
  
  baseUrl: string = 'http://localhost:8000/';
  constructor(
    private userService: UserService,
    private route: ActivatedRoute, 
    private updateNavbarService: UpdateNavbarService,
    private userFollowService: UserFollowServiceService,
    private chatService: ChatService // Inyectar el servicio de chat
    
  ){
    this.currentUser$ = this.userService.currentUser$;
  }
  
  ngOnInit(): void {
    this.onUpdateNavbar();
    this.userService.restoreSession();



    this.userService.currentUser$.subscribe(user => {
      this.isLogged = !!user;
      console.log('INFO USUARIO LOGUEADO! Usuario logueado: ',user)

      console.log('isLogged', this.isLogged);
      this.currentUser = user;  // Asignamos el usuario al currentUser
      if (this.isLogged) {
        this.connectToChat();  // Conectar al socket solo si el usuario está logueado
      }
      this.handleLoadingComplete();  // Manejar la carga completa
    });
    this.route.paramMap.pipe(
      switchMap(params => {
        const userId = params.get('id');
        if (userId) {
          return this.userService.getUserById(+userId).pipe(
            switchMap(userData => {
              return combineLatest([
                this.getFollowers(+userId).pipe(
                  finalize(() => this.handleLoadingComplete())
                ),
                this.getFollowed(+userId).pipe(
                  finalize(() => this.handleLoadingComplete())
                )
              ])
            })
          )  // Convertimos el id a número
        }
        return throwError('No user ID found');
      }),
      catchError(err => {
        console.error('Error fetching user:', err);
        return throwError(err); // Manejo de errores
      })
    ).subscribe({
      next: ([followers, followed]) => {
        this.followers = followers;
        this.followed = followed;
      },
      error: (err) => {
        console.error('Error fetching user:', err);
      },
    });
  }

  onUpdateNavbar() {
    this.updateNavbarService.setLoginStatus(true);
  }
  
  connectToChat() {
    if (this.currentUser && this.currentUser.id) {
      console.log('Conectando al socket para el usuario:', this.currentUser.id);
      this.chatService.registerUser(this.currentUser.id);
      this.chatService.connect(); // Conectar al socket
    }
  }

  handleLoadingComplete() {
    this.loadedCount++
    console.log('COUNT: ', this.loadedCount)
    if (this.loadedCount >= this.TOTAL_COMPONENTS) {
      setTimeout(() => {
        this.isLoading = false;
      }, 500);
    }
  }

  getFollowers(id: number):Observable<User[]> {
    return this.userFollowService.getFollowers(id);
  }

  getFollowed(id: number):Observable<User[]> {
    return this.userFollowService.getFollowing(id);
  }

  hoverOption(tab: 'Amigos' | 'Sesiones' | 'Nada'): void {
    if (this.optionTab !== tab) (this.optionTab = tab);
  }
}
