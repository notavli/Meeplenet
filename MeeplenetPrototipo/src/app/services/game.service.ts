import { HttpClient,HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Game } from '../models/game';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class GameService {
  games: Game[];
  API_URL = 'http://localhost:8000/api/games/';
  apiUrl ='http://127.0.0.1:8000/api';
  constructor(private http: HttpClient) {
    this.games = [];
  }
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
  getGames() {
    return this.http.get<Game[]>(this.API_URL);
  }

  getGamesByCategory(id: number): Observable<any> {
    return this.http.get<any>(`${this.API_URL}category/${id}`);
  }
  
  getGameById(id: number): Observable<Game> {
    return this.http.get<Game>(`${this.API_URL}${id}`);
  }

  deleteGame(id: number) {
    return this.http.delete(`${this.API_URL}${id}`);
  }

  updateGame(id: number, gameData: Game) {
    return this.http.put(`${this.API_URL}${id}`, gameData);
  }

  postGame(game: Game) {
    return this.http.post<Game>(this.API_URL, game);
  }
 // Método para obtener seguidores y seguidos
 getFollowersAndFollowing(): Observable<any> {
  return this.http.get(`${this.apiUrl}/recomanacions/seguits`, this.getAuthHeaders());
}

// Método para enviar una recomendación
sendRecommendation(gameId: number, receiverId: number, message?: string): Observable<any> {
  return this.http.post(`${this.apiUrl}/recomanacions`, {
    receiver_id: receiverId,
    message: message,
    game_id: gameId,  // Enviamos también el ID del juego
  }, this.getAuthHeaders());
}
// Método para obtener recomendaciones recibidas
getReceivedRecommendations(): Observable<any> {
  return this.http.get(`${this.apiUrl}/recomanacions/recibidas`, this.getAuthHeaders());
}
}
