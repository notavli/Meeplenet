import { HttpClient,HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CollectionService {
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
   * Get games from a user's collection
   * @param userId 
   * @returns Observable
   */
  getUserCollection(userId: number | undefined): Observable<any> {
    if (!userId) return throwError(() => new Error('ID de usuario inválido'));
    
    return this.http.get(
      `${this.API_URL}profile/games/collection/${userId}`,
      this.getAuthHeaders() // Añade los headers de autenticación
    ).pipe(
      catchError(error => {
        console.error('Error obteniendo colección:', error);
        return throwError(() => new Error('Error al obtener colección'));
      })
    );
  }

  addGameToCollection(userId: number | undefined, gameId: number): Observable<{message: string}> {
    if (!userId) return throwError(() => new Error('ID de usuario inválido'));
    
    return this.http.post<{message: string}>(
      `${this.API_URL}profile/games/collection/${userId}/add/${gameId}`,
      {},
      this.getAuthHeaders() 
    ).pipe(
      catchError(error => {
        console.error('Error agregando juego:', error);
        return throwError(() => new Error('Error al agregar juego a colección'));
      })
    );
  }

  removeGameFromCollection(userId: number | undefined, gameId: number): Observable<{message: string}> {
    if (!userId) return throwError(() => new Error('ID de usuario inválido'));
    
    return this.http.delete<{message: string}>(
      `${this.API_URL}profile/games/collection/${userId}/remove/${gameId}`,
      this.getAuthHeaders() 
    ).pipe(
      catchError(error => {
        console.error('Error eliminando juego:', error);
        return throwError(() => new Error('Error al eliminar juego de colección'));
      })
    );
  }

  // ADMIN METHODS
  //=============//

  getCollectionsByUser(userId: number): Observable<any> {
    return this.http.get(
      `${this.API_URL}user/${userId}/collections`,
      this.getAuthHeaders()
    ).pipe(
      catchError(error => {
        console.error('Error obteniendo colecciones por usuario:', error);
        return throwError(() => new Error('Error al obtener colecciones por usuario'));
      })
    );
  }

  getCollectionsByGame(gameId: number): Observable<any> {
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
