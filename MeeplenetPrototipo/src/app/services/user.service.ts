import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { User } from '../models/user';
import { map, tap } from 'rxjs/operators';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Router } from '@angular/router';
import { SocketService } from './socket.service';

// Importar CryptoJS para encriptar datos
import * as CryptoJS from 'crypto-js';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  users: any[] = [];

  API_URL = 'http://localhost:8000/api/';
  CleanAPI_URL = 'http://localhost:8000/api';

  private isAuthenticated = false;
  private tokenKey = 'auth_token'; // clave para guardar el token

  // Clave secreta para encriptar. ¡Cámbiala por una segura!
  private encryptionKey = 'TuClaveSecretaSegura123456789'; // Debe tener al menos 16 caracteres

  private currentUser: User | null = null;

  private currentUserSubject = new BehaviorSubject<User | null>(this.getCurrentUser());
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router,
    private socketService: SocketService // Inyecta el servicio SocketService
  ) {
    const storedUser = this.getCurrentUser();
    this.currentUserSubject = new BehaviorSubject<User | null>(storedUser);
  }

  // Función para encriptar datos
  private encrypt(data: string): string {
    return CryptoJS.AES.encrypt(data, this.encryptionKey).toString();
  }

  // Función para desencriptar datos
  private decrypt(cipherText: string): string {
    const bytes = CryptoJS.AES.decrypt(cipherText, this.encryptionKey);
    return bytes.toString(CryptoJS.enc.Utf8);
  }

  // LOGIN con token
  login(email: string, password: string): Observable<User> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

    return this.http.post(`${this.API_URL}login`, { email, password }, { headers }).pipe(
      tap((res: any) => {
        console.log('Login exitoso:', res);
        const user = {
          ...res.user,
          is_admin: Boolean(res.user.is_admin)
        };
        this.isAuthenticated = true;
        this.currentUser = res.user;
        localStorage.setItem(this.tokenKey, res.token);

        // Encriptar antes de guardar
        const encryptedUser = this.encrypt(JSON.stringify(res.user));
        localStorage.setItem('current_user', encryptedUser); // Guardar encriptado
        this.currentUserSubject.next(res.user);
        this.restoreSession();

        // Llamar a connect() de SocketService para conectar al socket
        this.socketService.connect(res.user.id); // Pasar el ID del usuario para conectar al socket
      }),
      map((res: any) => res.user)
    );
  }

  getCurrentUser(): User | null {
    const storedEncryptedUser = localStorage.getItem('current_user');
    if (!storedEncryptedUser) return null;

    try {
      // Desencriptar y parsear
      const decryptedUser = this.decrypt(storedEncryptedUser);
      const user = JSON.parse(decryptedUser);
      return {
        ...user,
        is_admin: Boolean(user.is_admin)
      };
    } catch (error) {
      console.error('Error al desencriptar el usuario', error);
      return null;
    }
  }

  getCurrentUser$(): Observable<User | null> {
    const user = this.getCurrentUser();
    return of(user);
  }

  // LOGOUT
  logout(): Observable<any> {
    return this.http
      .post(`${this.API_URL}logout`, {}, this.getAuthHeaders())
      .pipe(
        tap(() => {
          this.isAuthenticated = false;
          this.currentUser = null; // Limpia memoria
          localStorage.removeItem(this.tokenKey);
          localStorage.removeItem('current_user'); // Limpia localStorage también
          this.currentUserSubject.next(null);

          // Desconectar del socket
          this.socketService.disconnect(); // Desconectar del socket al hacer logout
        })
      );
  }

  restoreSession(): void {
    const user = this.getCurrentUser();
    this.currentUserSubject.next(user);
  }

  // VERIFICA si hay token
  isLoggedIn(): boolean {
    return !!localStorage.getItem(this.tokenKey);
  }

  // Obtiene el token actual
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  // Cabecera con token para llamadas protegidas
  private getAuthHeaders() {
    const token = this.getToken();
    return {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`,
      }),
    };
  }

  googleLogin(idToken: string): Observable<User> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

    return this.http.post(`${this.API_URL}auth/google`, { token: idToken }, { headers }).pipe(
      tap((res: any) => {
        this.isAuthenticated = true;
        this.currentUser = res.user;
        localStorage.setItem(this.tokenKey, res.token);

        // Encriptar antes de guardar
        const encryptedUser = this.encrypt(JSON.stringify(res.user));
        localStorage.setItem('current_user', encryptedUser); // Guardar encriptado
        this.currentUserSubject.next(res.user);
      }),
      map((res: any) => res.user)
    );
  }

  // CRUD protegidos
  getUsers() {
    return this.http.get<any[]>(`${this.API_URL}users`, this.getAuthHeaders());
  }

  getUserById(id: number) {
    return this.http.get<any>(
      `${this.API_URL}users/${id}`,
      this.getAuthHeaders()
    );
  }

  deleteUser(id: number) {
    return this.http.delete(
      `${this.API_URL}users/${id}`,
      this.getAuthHeaders()
    );
  }

  updateUser(id: number, userData: any) {
    return this.http.put(
      `${this.API_URL}users/${id}`,
      userData,
      this.getAuthHeaders()
    );
  }

  postUser(user: User) {
    return this.http.post<User>(
      `${this.API_URL}users`,
      user,
      this.getAuthHeaders()
    );
  }

  checkAdminStatus(): Observable<boolean> {
    return this.http.get<{ is_admin: boolean }>(`${this.API_URL}check-admin`, this.getAuthHeaders()).pipe(
      map(response => response.is_admin)
    );
  }

  changeAvatar(userId: number, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('avatar', file);

    return this.http.post(`http://localhost:8000/api/users/${userId}/avatar`, formData);
  }

  // Método para actualizar la portada
  updateCover(id: number, imageProfile: string) {
    return this.http.put(`${this.CleanAPI_URL}/users/${id}/cover`, { imageProfile });
  }
}