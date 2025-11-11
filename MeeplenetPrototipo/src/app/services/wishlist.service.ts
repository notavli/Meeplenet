import { HttpClient ,HttpHeaders} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class WishlistService {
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

  /**
   * Get games from a user's wishlist
   * @param userId
   * @returns Observable
   */
  getUserWishlist(userId: number | undefined): Observable<any> {
    return this.http.get(`${this.API_URL}profile/games/wishlist/${userId}`,
      this.getAuthHeaders()
    ).pipe(
      catchError(error =>{
        console.error('Error al obtener whilist;',error);
        return throwError(() => new Error('Error al obtener colección'));
      })
    );    
  }

  addGameToWishlist(userId: number | undefined, gameId: number): Observable<{message: string}> {
    return this.http.post<{message: string}>(
      `${this.API_URL}profile/games/wishlist/${userId}/add/${gameId}`,
      {},
      this.getAuthHeaders()
    ).pipe(
      catchError(error => {
        console.error('Error agregando juego:', error);
        return throwError(() => new Error('Error al agregar juego'));
      })
    );
  }

  // Eliminar juego de la colección
  removeGameFromWishlist(userId: number | undefined, gameId: number): Observable<{message: string}> {
    return this.http.delete<{message: string}>(
      `${this.API_URL}profile/games/wishlist/${userId}/remove/${gameId}`,
      this.getAuthHeaders()
    ).pipe(
      catchError(error => {
        console.error('Error eliminando juego:', error);
        return throwError(() => new Error('Error al eliminar juego'));
      })
    );
  }
  // ADMIN METHODS
  //=============//

  /**
   * List all games of a user
   * @param userId
   * @returns Observable
   */
  getwishlistsByUser(userId: number): Observable<any> {
    return this.http.get(`${this.API_URL}/user/${userId}/wishlists`,
      this.getAuthHeaders()
    ).pipe(
      catchError(error => {
        console.error('Error obteniendo colecciones por usuario:', error);
        return throwError(() => new Error('Error al obtener colecciones por usuario'));
      })
    );
  }

  /**
   * List all users by game in wishlist
   * @param gameId
   * @returns Observable
   */
  getwishlistsByGame(gameId: number): Observable<any> {
    return this.http.get(`${this.API_URL}/game/${gameId}/users`,
      this.getAuthHeaders()
    ).pipe(
      catchError(error => {
        console.error('Error obteniendo usuarios por juego:', error);
        return throwError(() => new Error('Error al obtener usuarios por juego'));
      })
    );
  }
}
