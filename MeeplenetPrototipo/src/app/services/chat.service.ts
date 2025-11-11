import { Injectable } from '@angular/core';
import { SocketService } from './socket.service';
import { Message } from '../models/Message';
import { BehaviorSubject } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private userId: number | null = null;

  onlineUserSubject = new BehaviorSubject<number[]>([]);
  onlineUsers$ = this.onlineUserSubject.asObservable();

  private historialSubject = new BehaviorSubject<Message[]>([]);
  historial$ = this.historialSubject.asObservable();

  constructor(
    private socketService: SocketService,
    private http: HttpClient
  ) {
    const user = localStorage.getItem('user');
    if (user) {
      this.userId = JSON.parse(user).id;
    }

  this.socketService.onConnectedUsers().subscribe((ids) => {
    this.onlineUserSubject.next(ids);
  });
    
    this.socketService.onMessageHistory().subscribe((mensajes: Message[]) => {
      console.log('Historial recibido desde socket:', mensajes);
      this.historialSubject.next(mensajes);
    });
  }

  registerUser(userId: number) {
    this.userId = userId;
    this.socketService.registerUser(userId); // 🔥 Decile al server
  }

  connect(): void {
    if (this.userId) {
      this.socketService.connect(this.userId);
      console.log(`Conectando al socket con el ID: ${this.userId}`);
    } else {
      console.error('No hay un usuario logueado, no se puede conectar al socket');
    }
  }

  disconnect(): void {
    this.socketService.disconnect();  // Llamamos al método disconnect del SocketService
    console.log('Usuario desconectado desde ChatService');
  }

  onReconnect(callback: () => void): void {
    this.socketService.onReconnect(callback);
  }
  
  sendMessage(message: Message): void {
    const { from, to, message: content } = message;
    this.socketService.sendPrivateMessage(from, to, content);
  }
  
  receiveMessage(callback: (message: Message) => void): void {
    this.socketService.onPrivateMessage((data) => {
      const message: Message = {
        from: data.from,
        to: 0, // lo podés omitir o completar si el backend lo manda
        message: data.message,
        timestamp: new Date(), // o usar el timestamp real si lo tenés
      };
      callback(message);
    });
  }

  getMessageHistory(from: number, to: number): void {
    console.log('Solicitando historial al backend con:', { from, to });
    this.historialSubject.next([]);
    this.socketService.getMessageHistory(from, to);
  }

  getChatContacts(userId: number): Observable<User[]> {
    // Llamada HTTP para obtener los usuarios con los que se ha tenido interacción
    return this.http.get<User[]>(`http://localhost:8000/api/messages/${userId}`);
  }

  getCurrentOnlineUsers(): number[] {
    return this.onlineUserSubject.getValue();
  }
  
}
