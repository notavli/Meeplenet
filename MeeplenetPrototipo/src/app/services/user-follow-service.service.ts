import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class UserFollowServiceService {
  API_URL = 'http://localhost:8000/api/';

  constructor(private http: HttpClient) {}

  // Método privado para obtener headers con autenticación
  private getAuthHeaders(): { headers: HttpHeaders } {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      console.error('No se encontró token de autenticación');
      throw new Error('Usuario no autenticado');
    }

    return {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      })
    };
  }

  getFollowers(id: number | null): Observable<any> {
    if (!id) return throwError(() => new Error('ID de usuario inválido'));
    
    return this.http.get(
      `${this.API_URL}followers/${id}`,
      this.getAuthHeaders()
    ).pipe(
      catchError(error => {
        console.error('Error obteniendo seguidores:', error);
        return throwError(() => new Error('Error al obtener seguidores'));
      })
    );
  }

  getFollowing(id: number | null): Observable<any> {
    if (!id) return throwError(() => new Error('ID de usuario inválido'));
    
    return this.http.get(
      `${this.API_URL}following/${id}`,
      this.getAuthHeaders()
    ).pipe(
      catchError(error => {
        console.error('Error obteniendo seguidos:', error);
        return throwError(() => new Error('Error al obtener usuarios seguidos'));
      })
    );
  }

  // Método para seguir a un usuario
  followUser(followedId: number, followerId: number): Observable<any> {
    if (!followedId || !followerId) return throwError(() => new Error('IDs inválidos'));
    
    return this.http.post(
      `${this.API_URL}follow`,
      {
        follower_id: followerId,
        followed_id: followedId,
      },
      this.getAuthHeaders()
    ).pipe(
      catchError(error => {
        console.error('Error siguiendo usuario:', error);
        return throwError(() => new Error('Error al seguir usuario'));
      })
    );
  }

  // Método para dejar de seguir a un usuario
  unfollowUser(followedId: number, followerId: number): Observable<any> {
    if (!followedId || !followerId) return throwError(() => new Error('IDs inválidos'));
    
    return this.http.post(
      `${this.API_URL}unfollow`,
      {
        follower_id: followerId,
        followed_id: followedId,
      },
      this.getAuthHeaders()
    ).pipe(
      catchError(error => {
        console.error('Error dejando de seguir usuario:', error);
        return throwError(() => new Error('Error al dejar de seguir usuario'));
      })
    );
  }

  // Método para verificar si el usuario actual sigue a un usuario
  isFollowingUser(followedId: number, followerId: number): Observable<any> {
    if (!followedId || !followerId) return throwError(() => new Error('IDs inválidos'));
    return this.http.post(
      `${this.API_URL}isFollowing`,
      {
        follower_id: followerId,
        followed_id: followedId,
      },
      this.getAuthHeaders()
    ).pipe(
      catchError(error => {
        console.error('Error verificando seguimiento:', error);
        return throwError(() => new Error('Error al verificar seguimiento'));
      })
    );
  }
}