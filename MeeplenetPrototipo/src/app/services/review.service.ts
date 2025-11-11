import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserService } from './user.service';

export interface Review {
  id?: number;
  user_id: number;
  game_id: number;
  rating: number;
  review_text?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReviewService {

  private apiUrl = 'http://localhost:8000/api/game-reviews';

  constructor(private http: HttpClient, private userService: UserService) {}

  // Método privado para obtener las cabeceras con autenticación
  private getAuthHeaders(): { headers: HttpHeaders } {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      console.error('No se encontró token de autenticación');
      throw new Error('Usuario no autenticado');
    }

    return {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`  // Agregar el token a las cabeceras
      })
    };
  }

  // Obtener todas las reseñas
  getAllReviews(): Observable<any> {
    return this.http.get(`${this.apiUrl}`, this.getAuthHeaders());
  }

  // Obtener reseñas por ID de juego
  getReviewsByGame(gameId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/game/${gameId}`, this.getAuthHeaders());
  }

  // Obtener reseñas por ID de usuario
  getReviewsByUser(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/user/${userId}`, this.getAuthHeaders());
  }

  // Crear una nueva reseña
  createReview(review: { game_id: number; rating: number; review_text?: string }): Observable<any> {
    const currentUser = this.userService.getCurrentUser();

    if (!currentUser) {
      return new Observable(observer => {
        observer.error('User not authenticated');
      });
    }

    const userId = currentUser.id;
    const reviewWithUser = { ...review, user_id: userId }; // Asocia el user_id con la reseña

    return this.http.post(`${this.apiUrl}`, reviewWithUser, this.getAuthHeaders()); // Enviar la reseña con el user_id
  }

  // Actualizar una reseña existente
  updateReview(id: number, review: { rating: number; review_text?: string }): Observable<any> {
    const currentUser = this.userService.getCurrentUser();

    if (!currentUser) {
      return new Observable(observer => {
        observer.error('User not authenticated');
      });
    }

    const reviewWithUser = {
      ...review,
      user_id: currentUser.id
    };

    return this.http.put(`${this.apiUrl}/${id}`, reviewWithUser, this.getAuthHeaders());
  }

  // Eliminar una reseña
  deleteReview(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, this.getAuthHeaders());
  }
}
