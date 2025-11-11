import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map, Observable, of, throwError } from 'rxjs';
import { UserService } from './user.service';

@Injectable({
  providedIn: 'root'
})
export class NewsService {
  private apiUrl = 'http://localhost:8000/api/news';
  public news: any[] = [];

  constructor(private http: HttpClient, private userService: UserService) { }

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

  // Obtener todas las noticias
  getAllNews(): Observable<any> {
    return this.http.get(this.apiUrl, this.getAuthHeaders());
  }

  // Obtener una noticia por su ID
  getNewsById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`, this.getAuthHeaders());
  }

  // Crear una nueva noticia
  createNews(newsData: any): Observable<any> {
    return this.http.post(this.apiUrl, newsData, this.getAuthHeaders());
  }

  // Actualizar una noticia
  updateNews(id: number, newsData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, newsData, this.getAuthHeaders());
  }

  // Eliminar una noticia
  deleteNews(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, this.getAuthHeaders());
  }

  uploadImage(formData: FormData) {
    return this.http.post('http://localhost:8000/api/upload-image', formData, this.getAuthHeaders());
  }

  uploadHeaderImage(newsId: number, formData: FormData) {
    const url = `http://localhost:8000/api/news/${newsId}/upload-image`;
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
    });
    return this.http.post(url, formData, { headers: headers });
  }

  // 👍 Tu funcionalidad: likes
  likeNews(newsId: number): Observable<any> {
    const user = this.userService.getCurrentUser();
    if (!user) return throwError(() => new Error('Usuario no autenticado'));

    return this.http.post(`${this.apiUrl}/${newsId}/like`, { user_id: user.id });
  }

  unlikeNews(newsId: number): Observable<any> {
    const user = this.userService.getCurrentUser();
    if (!user) return throwError(() => new Error('Usuario no autenticado'));

    return this.http.delete(`${this.apiUrl}/${newsId}/like`, { body: { user_id: user.id } });
  }

  hasUserLiked(newsId: number): Observable<boolean> {
    const user = this.userService.getCurrentUser();
    if (!user) return of(false);

    return this.http.get<{ liked: boolean }>(`${this.apiUrl}/${newsId}/like/${user.id}`)
      .pipe(map(res => res.liked));
  }

  getLikesCount(newsId: number): Observable<number> {
    return this.http.get<{ likes_count: number }>(`${this.apiUrl}/${newsId}/likes-count`)
      .pipe(map(res => res.likes_count));
  }
}
