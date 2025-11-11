import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Message } from '../models/Message';
import { Observable, BehaviorSubject } from 'rxjs';
import * as CryptoJS from 'crypto-js'; // Import CryptoJS

@Injectable({
  providedIn: 'root'
})
export class SocketService {
  private socket: Socket | null = null;
  private connectedUsersSubject = new BehaviorSubject<number[]>([]);
  connectedUsers$ = this.connectedUsersSubject.asObservable();
  private connectedSubject = new BehaviorSubject<boolean>(false);
  private isUserRegistered = false;

  // 🔑 Clave secreta - debe ser la misma que en UserService
  private encryptionKey = 'TuClaveSecretaSegura123456789';

  constructor() {
    const storedEncryptedUser = localStorage.getItem('current_user');
    if (storedEncryptedUser) {
      try {
        const decryptedUser = this.decrypt(storedEncryptedUser);
        const user = JSON.parse(decryptedUser);
        if (user && user.id) {
          this.connect(user.id);
        }
      } catch (error) {
        console.error('Error al desencriptar o parsear el usuario:', error);
      }
    }
  }

  private decrypt(cipherText: string): string {
    const bytes = CryptoJS.AES.decrypt(cipherText, this.encryptionKey);
    return bytes.toString(CryptoJS.enc.Utf8);
  }

  connect(userId: number): void {
    if (!this.socket) {
      this.socket = io('http://localhost:3001', {
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        timeout: 5000
      });

      this.socket.on('connect', () => {
        console.log('Conectado al socket con ID:', this.socket?.id);
        this.registerUser(userId);
        this.connectedSubject.next(true);
      });

      this.socket.on('reconnect', () => {
        console.log('Reconectado al socket con ID:', this.socket?.id);
      });

      this.socket.on('connect_error', (error: any) => {
        console.error('Error de conexión al socket:', error);
        this.connectedSubject.next(false);
      });

      this.socket.on('connect_timeout', () => {
        console.error('Conexión al socket agotada');
        this.connectedSubject.next(false);
      });

      this.socket.on('usuarios-conectados', (data: number[]) => {
        console.log('Usuarios conectados:', data);
        this.connectedUsersSubject.next(data);
      });
    }
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      console.log('Usuario desconectado');
      this.connectedSubject.next(false);
      this.connectedUsersSubject.next([]);
    }
  }

  registerUser(userId: number): void {
    if (this.socket && !this.isUserRegistered) {
      this.socket.emit('registrarUsuario', { id: userId });
      console.log(`Usuario ${userId} registrado con socket ID: ${this.socket?.id}`);
      this.isUserRegistered = true;
    } else if (!this.isUserRegistered) {
      console.error('Socket no está conectado o el usuario ya está registrado');
    }
  }

  isConnected(): Observable<boolean> {
    return this.connectedSubject.asObservable();
  }

  onConnectedUsers(): Observable<number[]> {
    return this.connectedUsers$.pipe();
  }

  getConnectedUsers(): Observable<number[]> {
    return this.connectedUsersSubject.asObservable();
  }

  onReconnect(callback: () => void): void {
    this.socket?.on('reconnect', callback);
  }

  sendPrivateMessage(from: number, to: number, message: string): void {
    if (this.socket) {
      this.socket.emit('mensajePrivado', { from, to, message });
    } else {
      console.error('Socket no está conectado');
    }
  }

  onPrivateMessage(callback: (data: { from: number, message: string }) => void): void {
    this.socket?.on('mensajePrivado', callback);
  }

  getMessageHistory(from: number, to: number): void {
    if (this.socket) {
      this.socket.emit('obtenerHistorial', { from, to });
    } else {
      console.error('Socket no está conectado');
    }
  }

  onMessageHistory(): Observable<Message[]> {
    return new Observable<Message[]>((observer) => {
      this.socket?.on('historialMensajes', (mensajes: Message[]) => {
        observer.next(mensajes);
      });
    });
  }
}