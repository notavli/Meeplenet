// Authors: Daniel Martinez, Ahsan Shabbir, Emiliano Carrizo

import {
  Component,
  EventEmitter,
  Input,
  model,
  OnDestroy,
  Output,
} from '@angular/core';
import { UserFollowServiceService } from '../../../../services/user-follow-service.service';
import { UserService } from '../../../../services/user.service';
import { User } from '../../../../models/user';
import { ChatService } from '../../../../services/chat.service';
import { NgClass } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ChatSearchComponent } from '../chat-search/chat-search.component';

@Component({
  selector: 'app-chat-contact-list',
  standalone: true,
  imports: [NgClass, ChatSearchComponent],
  templateUrl: './chat-contact-list.component.html',
  styleUrl: './chat-contact-list.component.css',
})
export class ChatContactListComponent implements OnDestroy {
  // Component variables
  @Input() onlineUsers: number[] = [];
  @Output() selectedUser = new EventEmitter<User>();
  currentUser: User | null = null;
  follows: User[] = [];
  private destroy$ = new Subject<void>();
  loadFollowers: boolean = false;
  isExpanded = model<boolean>();

  // Component constructor
  constructor(
    private userService: UserService,
    private followService: UserFollowServiceService,
    private chatService: ChatService
  ) {}

  /**
   * Retrieves the current user, loads their following list,
   * subscribes to the list of online users,
   * and re-registers the user in case of reconnection.
   */
  ngOnInit(): void {
    // Obtención del usuario actual
    this.userService.getCurrentUser$().subscribe({
      next: (user) => {
        this.currentUser = user;
        console.log('Current User: ', this.currentUser);
        if (this.currentUser?.id !== undefined) {
          this.onLoadFollowers();
        }
      },
      error: (err) =>
        console.error('Ocurrió un problema al obtener el usuario.', err),
    });

    // Suscripción a la lista de usuarios online
    this.chatService.onlineUsers$
      .pipe(takeUntil(this.destroy$))
      .subscribe((users) => {
        console.log('Usuarios online actualizados:', users);
        this.onlineUsers = users;
      });

    // Reconexión y re-registro del usuario en el chat
    this.chatService.onReconnect(() => {
      if (this.currentUser?.id) {
        console.log(`Reconectado, registrando usuario: ${this.currentUser.id}`);
        this.chatService.registerUser(this.currentUser.id);
      }
    });
  }

  /**
   * Fetches the list of users the current user is following.
   * Updates the local follow list and marks it as loaded.
   */
  onLoadFollowers(): void {
    const userId: number | null = this.currentUser?.id ?? null;
    this.followService.getFollowing(userId).subscribe({
      next: (follows) => {
        if (!follows || follows.length === 0) {
          console.log('El usuario no sigue a nadie');
          this.follows = [];
        } else {
          this.follows = follows;
          console.log('Follows: ', this.follows);
        }
        this.loadFollowers = true;
      },
      error: (err) => {
        console.error(
          'Hubo un error al tratar de acceder a los seguidores',
          err
        );
      },
    });
  }

  /**
   * Checks if a user with the given ID is currently online.
   * @param userId - The ID of the user to check
   * @returns true if the user is online, false otherwise
   */
  isOnline(userId: number): boolean {
    return this.onlineUsers.includes(userId);
  }

  /**
   * Emits the selected user through an Output event for external use.
   * @param user - The selected user object
   */
  selected(user: User): void {
    this.selectedUser.emit(user);
  }

  /**
   * Cleans up subscriptions and other resources.
   */
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
