import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Game } from '../models/game';
import { Session } from '../models/session';

@Injectable({
  providedIn: 'root'
})
export class SessionService {
  private API_URL = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  /**
   * Genera headers con autenticación.
   */
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('auth_token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    });
  }

  // --- CRUD de Sesiones ---

  createSession(sessionData: any): Observable<any> {
    return this.http.post(`${this.API_URL}/sessions`, sessionData, {
      headers: this.getHeaders()
    });
  }

  getSessions(page: number = 1): Observable<any> {
    return this.http.get(`${this.API_URL}/sessions?page=${page}`, {
      headers: this.getHeaders()
    });
  }

  getAllSessions(): Observable<any> {
    return this.http.get(`${this.API_URL}/sessions`, {
      headers: this.getHeaders()
    });
  }

  getSession(id: number): Observable<any> {
    return this.http.get(`${this.API_URL}/sessions/${id}`, {
      headers: this.getHeaders()
    });
  }

  updateSession(id: number, data: any): Observable<any> {
    return this.http.put(`${this.API_URL}/sessions/${id}`, data, {
      headers: this.getHeaders()
    });
  }

  deleteSession(id: number): Observable<any> {
    return this.http.delete(`${this.API_URL}/sessions/${id}`, {
      headers: this.getHeaders()
    });
  }

  // --- Juegos ---

  getGames(): Observable<Game[]> {
    return this.http.get<Game[]>(`${this.API_URL}/games`, {
      headers: this.getHeaders()
    });
  }

  // --- Invitaciones ---

  inviteUsersToSession(sessionId: number, userIds: number[]): Observable<any> {
    return this.http.post(`${this.API_URL}/sessions/${sessionId}/invitations`, {
      user_ids: userIds
    }, {
      headers: this.getHeaders()
    });
  }

  getInvitedSessions(userId: number): Observable<any> {
    return this.http.get(`${this.API_URL}/sessions/invited/${userId}`, {
      headers: this.getHeaders()
    });
  }

  // --- Seguidores ---

  getFollowers(userId: number): Observable<any> {
    return this.http.get(`${this.API_URL}/followers/${userId}`, {
      headers: this.getHeaders()
    });
  }
}
