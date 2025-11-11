import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, of,BehaviorSubject,map   } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private apiUrl = 'http://localhost:8000/api/notifications';
  private unreadCountSubject = new BehaviorSubject<number>(0);
  public unreadCount$ = this.unreadCountSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  private getAuthHeaders(): HttpHeaders | null {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      this.handleUnauthorized();
      return null;
    }
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    });
  }

  /**
   * Obtiene todas las notificaciones del backend
   */
  getNotifications(): Observable<any> {
    const headers = this.getAuthHeaders();
    if (!headers) return of(null);

    return this.http.get<any>(this.apiUrl, { headers }).pipe(
      catchError((error: HttpErrorResponse) => this.handleError(error))
    );
  }

  /**
   * Marca mensajes específicos como leídos (opcional)
   */
  markAsRead(messageIds: number[]): Observable<any> {
    const headers = this.getAuthHeaders();
    if (!headers || !messageIds.length) return of(null);

    return this.http.post(
      `${this.apiUrl}/mark-read`,
      { message_ids: messageIds },
      { headers }
    ).pipe(
      catchError((error: HttpErrorResponse) => this.handleError(error))
    );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    console.error('Error en NotificationService:', error);

    if (error.status === 401) {
      this.handleUnauthorized();
      return throwError(() => 'Sesión expirada');
    }

    const errorMsg = error.error?.error || 'Error al procesar notificaciones';
    return throwError(() => errorMsg);
  }

  private handleUnauthorized(): void {
    localStorage.removeItem('auth_token');
    this.router.navigate(['/login']);
  }
  // Método para obtener el conteo de no leídos
  getUnreadCount(): Observable<number> {
    const headers = this.getAuthHeaders();
    if (!headers) return of(0);

    return this.http.get<{unread_count: number}>(`${this.apiUrl}/unread-count`, { headers }).pipe(
      map(response => response.unread_count),
      catchError(() => of(0))
    );
  }

  // Actualizar el conteo cuando marques como leído
  private updateUnreadCount(count: number): void {
    this.unreadCountSubject.next(count);
  }
}