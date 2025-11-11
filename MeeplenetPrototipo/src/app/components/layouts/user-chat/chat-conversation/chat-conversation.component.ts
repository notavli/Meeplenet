// Authors: Daniel Martinez, Ahsan Shabbir, Emiliano Carrizo

import {
  AfterViewChecked,
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  CUSTOM_ELEMENTS_SCHEMA,
  model,
  ElementRef,
  ViewChild,
} from '@angular/core';
import { ChatService } from '../../../../services/chat.service';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../../services/user.service';
import { User } from '../../../../models/user';
import { Message } from '../../../../models/Message';
import { NgClass } from '@angular/common';
import { PickerComponent } from '@ctrl/ngx-emoji-mart';

@Component({
  selector: 'app-chat-conversation',
  standalone: true,
  imports: [FormsModule, NgClass, PickerComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './chat-conversation.component.html',
  styleUrl: './chat-conversation.component.css',
})
export class ChatConversationComponent
  implements OnInit, OnChanges, AfterViewChecked
{
  // Component variables
  @Input() receptor!: User;
  currentUser: User | null = null;
  msg: string = '';
  history: Message[] = [];
  loadHistory: boolean = false;
  isExpanded = model<boolean>();
  @ViewChild('draggableBox') draggableBox!: ElementRef;
  @ViewChild('messageContainer') private messageContainer!: ElementRef;
  hideEmojis: boolean = true;
  isDragging = false;
  private offset = { x: 0, y: 0 };
  i18n = {
    search: 'Buscar',
    emojilist: 'Lista de Emojis',
    notfound: 'No se encontraron emojis',
    clear: 'Limpiar',
    categories: {
      search: 'Resultados de Búsqueda',
      recent: 'Frecuentemente Usados',
      people: 'Emoticonos y Personas',
      nature: 'Animales y Naturaleza',
      foods: 'Comida y Bebidas',
      activity: 'Actividad',
      places: 'Viajes y Lugares',
      objects: 'Objetos',
      symbols: 'Símbolos',
      flags: 'Banderas',
      custom: 'Personalizado',
    },
    skintones: {
      1: 'Tono de Piel Predeterminado',
      2: 'Tono de Piel Claro',
      3: 'Tono de Piel Medio-Claro',
      4: 'Tono de Piel Medio',
      5: 'Tono de Piel Medio-Oscuro',
      6: 'Tono de Piel Oscuro',
    },
  };

  // Component constructor
  constructor(
    private chatService: ChatService,
    private userService: UserService
  ) {}

  /**
   * Initializes the input capitalization, fetches current user,
   * retrieves chat history, and subscribes to socket messages.
   */
  ngOnInit(): void {
    this.firstCapitalLetter();
    console.log('ngOnInit ejecutado');

    this.userService.getCurrentUser$().subscribe({
      next: (user) => {
        this.currentUser = user;
        console.log('Usuario actual:', this.currentUser);

        if (this.receptor?.id && this.currentUser?.id) {
          console.log(
            'Llamando a getMessageHistory con:',
            this.currentUser.id,
            this.receptor.id
          );
          this.chatService.getMessageHistory(
            this.currentUser.id,
            this.receptor.id
          );
        }

        this.chatService.receiveMessage((data) => {
          console.log('Mensaje recibido vía socket:', data);
          this.history.push(data); // o transformarlo si es necesario
        });
      },
      error: (err) => console.error('Error al obtener el usuario actual:', err),
    });

    this.chatService.historial$.subscribe((messages) => {
      console.log('Mensajes recibidos desde historial$:', messages);
      this.history = messages;
      setTimeout(() => {
        this.loadHistory = true;
      }, 500);
    });
  }

  /**
   * Lifecycle hook that is called when input-bound properties change.
   * Triggers message history update when the 'receptor' changes.
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['receptor']) {
      console.log('Cambio en receptor:', changes['receptor']);
      if (this.receptor?.id && this.currentUser?.id) {
        console.log(
          'Llamando a getMessageHistory desde ngOnChanges con:',
          this.currentUser.id,
          this.receptor.id
        );
        this.chatService.getMessageHistory(
          this.currentUser.id,
          this.receptor.id
        );
      }
    }
  }

  /**
   * Lifecycle hook that is called after the view has been checked.
   * Scrolls to the latest message.
   */
  ngAfterViewChecked(): void {
    this.autoScroll();
    this.scrollToBottom();
  }

  /**
   * Sends a message if input is not empty and users are defined.
   * Updates local history and notifies the server.
   */
  send(): void {
    if (this.msg.trim() === '') {
      return;
    }
    if (this.currentUser?.id != null && this.receptor.id !== undefined) {
      const message: Message = {
        from: this.currentUser.id,
        to: this.receptor.id,
        message: this.msg,
        timestamp: new Date(),
      };
      this.history.push(message);
      this.chatService.sendMessage(message);
      this.msg = '';
      this.autoScroll();
    } else {
      console.error('No se pudo enviar el message: usuario no definido');
    }
  }

  /**
   * Fetches message history between two users and updates local history.
   */
  getHistory(from: number, to: number): void {
    this.chatService.getMessageHistory(from, to);
    this.chatService.historial$.subscribe((messages) => {
      console.log('Historial: ', messages);
      this.history = messages;
    });
  }

  /**
   * Automatically scrolls the message container to the last message.
   */
  autoScroll() {
    const elements = document.getElementsByClassName('msg');
    if (elements.length === 0) return;

    const last = elements[elements.length - 1] as HTMLElement;
    const toppos = last.offsetTop;

    const container = document.getElementById('messageContainer');
    if (container) {
      container.scrollTop = toppos;
    }
  }

  /**
   * Scrolls to the bottom of the message container safely.
   */
  private scrollToBottom(): void {
    try {
      this.messageContainer.nativeElement.scrollTop =
        this.messageContainer.nativeElement.scrollHeight;
    } catch (err) {
      console.error('Error al hacer scroll', err);
    }
  }

  /**
   * Formats a timestamp to 'hh:mm' format.
   */
  formatTime(timestamp: Date): string {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  /**
   * Capitalizes the first letter of the message input field on typing.
   */
  firstCapitalLetter(): void {
    const input = document.getElementById('message-input');
    input?.addEventListener('input', (e) => {
      const target = e.target as HTMLInputElement;
      const value = target.value;
      if (value.length === 1) {
        target.value = value.toUpperCase();
      }
    });
  }

  /**
   * Checks whether the input field contains non-whitespace characters.
   */
  inputIsEmpty(): boolean {
    return this.msg.trim().length > 0 ? true : false;
  }

  /**
   * Toggles the visibility of the emoji picker.
   */
  showEmojis(): void {
    this.hideEmojis = !this.hideEmojis;
  }

  /**
   * Appends a selected emoji to the message input.
   */
  addEmoji(event: any) {
    this.msg += event.emoji.native; // Agrega el emoji seleccionado al campo de texto
  }

  /**
   * Initializes drag for the draggable UI element.
   */
  startDrag(event: MouseEvent) {
    this.isDragging = true;

    const box = this.draggableBox.nativeElement as HTMLElement;
    this.offset = {
      x: event.clientX - box.offsetLeft,
      y: event.clientY - box.offsetTop,
    };

    document.addEventListener('mousemove', this.onMouseMove);
    document.addEventListener('mouseup', this.stopDrag);
  }

  /**
   * Handles the mousemove event to reposition the draggable element.
   * Applies viewport boundaries.
   */
  onMouseMove = (event: MouseEvent) => {
    if (!this.isDragging) return;

    const box = this.draggableBox.nativeElement as HTMLElement;
    const boxWidth = box.offsetWidth;
    const boxHeight = box.offsetHeight;

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let newLeft = event.clientX - this.offset.x;
    let newTop = event.clientY - this.offset.y;

    // Limites horizontales
    if (newLeft < 0) newLeft = 0;
    if (newLeft + boxWidth > viewportWidth) newLeft = viewportWidth - boxWidth;

    // Limites verticales
    if (newTop < 0) newTop = 0;
    if (newTop + boxHeight > viewportHeight)
      newTop = viewportHeight - boxHeight - 10;

    box.style.left = `${newLeft}px`;
    box.style.top = `${newTop}px`;
  };

  /**
   * Stops dragging and removes related event listeners.
   */
  stopDrag = () => {
    this.isDragging = false;
    document.removeEventListener('mousemove', this.onMouseMove);
    document.removeEventListener('mouseup', this.stopDrag);
  };
}
