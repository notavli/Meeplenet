// Authors: Daniel Martinez, Ahsan Shabbir, Emiliano Carrizo

import { Component, EventEmitter, Input, model, Output } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { User } from '../../../../models/user';
import { ChatService } from '../../../../services/chat.service';
import { UserFollowServiceService } from '../../../../services/user-follow-service.service';
import { UserService } from '../../../../services/user.service';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-latest-chats',
  standalone: true,
  imports: [NgClass],
  templateUrl: './latest-chats.component.html',
  styleUrl: './latest-chats.component.css',
})
export class LatestChatsComponent {
  // Component variables
  @Input() onlineUsers: number[] = [];
  @Output() selectedUser = new EventEmitter<User>();
  currentUser: User | null = null;
  chats: User[] = [];
  private destroy$ = new Subject<void>();
  loadChats: boolean = false;
  isExpanded = model<boolean>();

  // Component constructor
  constructor(
    private userService: UserService,
    private chatService: ChatService
  ) {}

  /**
   * Fetches the current user, retrieves their chat contacts,
   * subscribes to the online users list, and re-registers the user on reconnect.
   */
  ngOnInit(): void {
    // Obtención del usuario actual
    this.userService.getCurrentUser$().subscribe({
      next: (user) => {
        this.currentUser = user;
        console.log('Current User: ', this.currentUser);
        if (this.currentUser?.id !== undefined) {
          this.loadChatContacts();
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
   * Retrieves the chat contacts of the current user.
   * Updates the local contact list and sets the loading flag.
   */
  loadChatContacts(): void {
    const userId: number | null = this.currentUser?.id ?? null;
    if (userId) {
      this.chatService.getChatContacts(userId).subscribe({
        next: (contacts) => {
          if (!contacts || contacts.length === 0) {
            console.log('No hay contactos para este usuario');
            this.chats = [];
          } else {
            this.chats = contacts; // Guardamos los contactos que nos devuelve el servicio
            console.log('Contactos del chat: ', this.chats);
          }
          this.loadChats = true;
        },
        error: (err) => {
          console.error(
            'Hubo un error al tratar de obtener los contactos del chat',
            err
          );
        },
      });
    }
  }

  /**
   * Returns whether the given user ID is present in the online users list.
   * @param userId - ID of the user to check
   * @returns true if the user is online, false otherwise
   */
  isOnline(userId: number): boolean {
    return this.onlineUsers.includes(userId);
  }

  /**
   * Emits the selected user to the parent component via output event.
   * @param user - The user that was selected
   */
  selected(user: User): void {
    this.selectedUser.emit(user);
  }

  /**
   * Cleans up the active subscriptions by completing the destroy$ subject.
   */
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
