import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class FavouritesService {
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

  // USER METHODS
  //=============//

  getUserFavourites(userId: number | undefined): Observable<any> {
    if (!userId) return throwError(() => new Error('ID de usuario inválido'));
    
    return this.http.get(
      `${this.API_URL}profile/games/favourites/${userId}`,
      this.getAuthHeaders() 
    ).pipe(
      catchError(error => {
        console.error('Error obteniendo favoritos:', error);
        return throwError(() => new Error('Error al obtener favoritos'));
      })
    );
  }

  addGameToFavourites(userId: number | undefined, gameId: number): Observable<{message: string}> {
    if (!userId) return throwError(() => new Error('ID de usuario inválido'));
    
    return this.http.post<{message: string}>(
      `${this.API_URL}profile/games/favourites/${userId}/add/${gameId}`,
      {},
      this.getAuthHeaders() // 👈 Añade los headers aquí
    ).pipe(
      catchError(error => {
        console.error('Error agregando juego:', error);
        return throwError(() => new Error('Error al agregar juego'));
      })
    );
  }

  removeGameFromFavourites(userId: number | undefined, gameId: number): Observable<{message: string}> {
    if (!userId) return throwError(() => new Error('ID de usuario inválido'));
    
    return this.http.delete<{message: string}>(
      `${this.API_URL}profile/games/favourites/${userId}/remove/${gameId}`,
      this.getAuthHeaders() // 👈 Añade los headers aquí
    ).pipe(
      catchError(error => {
        console.error('Error eliminando juego:', error);
        return throwError(() => new Error('Error al eliminar juego'));
      })
    );
  }

  // ADMIN METHODS
  //=============//

  getFavouritesByUser(userId: number): Observable<any> {
    return this.http.get(
      `${this.API_URL}user/${userId}/favourites`, // Corregí la URL (eliminé / adicional)
      this.getAuthHeaders()
    ).pipe(
      catchError(error => {
        console.error('Error obteniendo favoritos por usuario:', error);
        return throwError(() => new Error('Error al obtener favoritos por usuario'));
      })
    );
  }

  getFavouritesByGame(gameId: number): Observable<any> {
    return this.http.get(
      `${this.API_URL}game/${gameId}/users`,
      this.getAuthHeaders()
    ).pipe(
      catchError(error => {
        console.error('Error obteniendo usuarios por juego:', error);
        return throwError(() => new Error('Error al obtener usuarios por juego'));
      })
    );
  }
}