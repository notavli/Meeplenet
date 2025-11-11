import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SessionService } from '../../../services/session.service';
import { Session } from '../../../models/session';

//this component is for administrators to view and manage sessions
// in the database. It allows them to delete sessions and view session details.


@Component({
  selector: 'app-sessions-list',
  standalone: true,
  imports: [CommonModule],  // Importa CommonModule para *ngFor, etc.
  templateUrl: './sessions-list.component.html',
  styleUrls: ['./sessions-list.component.css']
})
export class SessionsListComponent implements OnInit {

  sessions: Session[] = [];
  loading: boolean = false;
  error: string | null = null;

  constructor(private sessionService: SessionService) {}

  ngOnInit() {
    this.loadSessions();
  }

loadSessions() {
  this.loading = true;
  this.error = null;
  this.sessionService.getAllSessions().subscribe({
    next: (data) => {
      console.log('Sesiones recibidas:', data);
      this.sessions = data.data; // <-- Aquí ajustamos a la estructura correcta
      this.loading = false;
    },
    error: (err) => {
      console.error('Error al cargar sesiones:', err);
      this.error = 'Error al cargar las sesiones';
      this.loading = false;
    }
  });
}


  deleteSession(id: number) {
    if (!confirm('¿Seguro que quieres eliminar esta sesión?')) {
      return;
    }
    this.sessionService.deleteSession(id).subscribe({
      next: () => {
        // Recargar la lista tras borrar
        this.sessions = this.sessions.filter(s => s.id !== id);
      },
      error: (err) => {
        alert('Error al eliminar la sesión');
        console.error(err);
      }
    });
  }
}
