import { Component, OnInit } from '@angular/core';
import { NotificationService } from '../../services/notification.service';
import { CommonModule, DatePipe } from '@angular/common';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.css'],
  providers: [DatePipe]
})
export class NotificationsComponent implements OnInit {
  show(message: string, arg1: string) {
    throw new Error('Method not implemented.');
  }
  notifications: any = {
    recommendations: [],
    followers: [],
    messages: []
  };
  errorMessage: string = '';
  isLoading: boolean = true;

  constructor(
    private notificationService: NotificationService,
    private datePipe: DatePipe
  ) {}

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.isLoading = true;
    this.errorMessage = '';
  
    this.notificationService.getNotifications().subscribe({
      next: (response) => {
        if (response && response.success) {
          this.notifications = {
            recommendations: (response.notifications?.recommendations || []).map((rec: any) => ({
              ...rec,
              // Eliminado: gameName viene ya desde el backend
              sender: {
                username: rec.sender?.username || 'Usuario desconocido'
              }
            })),
            followers: response.notifications?.followers || [],
            messages: response.notifications?.messages || []
          };
  
          console.log('Notificaciones procesadas:', this.notifications);
        } else {
          this.errorMessage = 'Respuesta inesperada del servidor';
        }
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = err || 'Error al cargar notificaciones';
        this.isLoading = false;
        console.error('Error:', err);
      }
    });
  }

  // Método para marcar mensajes como leídos
  markAsRead(messageId: number): void {
    const message = this.notifications.messages.find((m: any) => m.id === messageId);
    if (message && !message.read) {
      this.notificationService.markAsRead([messageId]).subscribe({
        next: () => {
          message.read = true;
        },
        error: (err) => {
          console.error('Error al marcar como leído:', err);
        }
      });
    }
  }

  formatDate(dateString: string): string {
    return this.datePipe.transform(dateString, 'mediumDate') || '';
  }

  formatDateTime(dateString: string): string {
    return this.datePipe.transform(dateString, 'short') || '';
  }
}