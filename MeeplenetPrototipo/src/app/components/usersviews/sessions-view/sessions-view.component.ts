import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SessionService } from '../../../services/session.service';
import { UserService } from '../../../services/user.service';
import { Session } from '../../../models/session';
import { HttpClientModule } from '@angular/common/http';
import { NotificationsComponent } from '../../layouts/notifications/notifications.component';
import { PageTitleComponent } from "../../layouts/page-title/page-title.component";

@Component({
  selector: 'app-sessions-view',
  standalone: true,
  imports: [RouterModule, CommonModule, HttpClientModule, NotificationsComponent, PageTitleComponent],
  templateUrl: './sessions-view.component.html',
  styleUrls: ['./sessions-view.component.css']
})
export class SessionsViewComponent implements OnInit {
  sessions: Session[] = [];
  mySessions: Session[] = [];
  invitedSessions: Session[] = [];
  userId: number | null = null;
  currentUser: any = null;
  @ViewChild(NotificationsComponent) modal!: NotificationsComponent;

  constructor(
    private router: Router,
    private userService: UserService,
    private sessionService: SessionService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.userService.getCurrentUser();
    this.userId = this.currentUser?.id ?? null;

    if (this.userId === null) {
      console.error('Usuario no autenticado');
      this.router.navigate(['/login']);
    } else {
      this.loadSessions();
    }
  }
loadSessions(): void {
  this.sessionService.getAllSessions().subscribe({
    next: (response: any) => {
      // Aquí accedes a response.data porque el backend devuelve objeto con data
      this.mySessions = response.data.filter(
        (session: any) => session.creator_id === this.userId
      );
    },
    error: (err) => {
      console.error('Error loading all sessions:', err);
      this.mySessions = [];
    }
  });

  this.sessionService.getInvitedSessions(this.userId!).subscribe({
    next: (response: any) => {
      // Aquí response es un array directamente
      this.invitedSessions = response;
    },
    error: (err) => {
      console.error('Error loading invited sessions:', err);
      this.invitedSessions = [];
    }
  });
}


  editSession(sessionId: number): void {
    this.router.navigate(['/sessions/edit', sessionId]);
  }

  confirmDelete(sessionId: number, sessionName: string): void {
    if (confirm(`¿Estás seguro de que quieres eliminar la sesión "${sessionName}"? Esta acción no se puede deshacer.`)) {
      this.deleteSession(sessionId);
    }
  }

  deleteSession(sessionId: number): void {
    this.sessionService.deleteSession(sessionId).subscribe({
      next: () => {
        this.loadSessions();
        this.showModal('Sesión eliminada correctamente', 'success');
      },
      error: (err) => {
        console.error('Error al eliminar la sesión:', err);
        this.showModal(`Error al eliminar la sesión: ${err.message || 'Error del servidor'}`, 'error');
      }
    });
  }

  isCreator(session: Session): boolean {
    return session.creator_id === this.userId;
  }

  goToCreateSession() {
    this.router.navigate(['/sessions/create']);
  }
  showModal(message: string, type: 'success' | 'error' | 'info') {
    this.modal.show(message, type);
  }
}
