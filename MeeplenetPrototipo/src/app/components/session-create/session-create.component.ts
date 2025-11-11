import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { SessionService } from '../../services/session.service';
import { Router, RouterModule } from '@angular/router';
import { Game } from '../../models/game';
import { UserService } from '../../services/user.service';
import { FormsModule } from '@angular/forms';
import { NotificationsComponent } from '../layouts/notifications/notifications.component';
@Component({
  selector: 'app-session-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    FormsModule,
    NotificationsComponent,
  ],
  templateUrl: './session-create.component.html',
  styleUrls: ['./session-create.component.css'],
})
export class SessionCreateComponent implements OnInit {
  sessionForm: FormGroup;
  games: Game[] = [];
  followers: any[] = []; // Todos los seguidores
  filteredFollowers: any[] = []; // Seguidores filtrados
  invitedUserIds: number[] = []; // IDs de usuarios invitados
  showInviteError = false;
  isLoading = false;
  minDate: string;
  @ViewChild(NotificationsComponent) modal!: NotificationsComponent;

  searchTerm: string = ''; // Término de búsqueda
  showAllFollowersModal: boolean = false; // Control del modal

  constructor(
    private fb: FormBuilder,
    private sessionService: SessionService,
    public router: Router,
    private userService: UserService
  ) {
    const today = new Date();
    this.minDate = today.toISOString().slice(0, 16);

    this.sessionForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      game_id: ['', Validators.required],
      session_location: ['', [Validators.required, Validators.maxLength(200)]],
      session_date: [this.minDate, Validators.required],
      invited_users: [[]],
    });
  }

  ngOnInit(): void {
    this.loadGames();
    this.loadFollowers();
  }

  loadGames(): void {
    this.sessionService.getGames().subscribe({
      next: (response: any) => {
        this.games = response.data || response;
      },
      error: (err) => {
        console.error('Error loading games:', err);
        this.showModal('Error al cargar los juegos', 'error');
      },
    });
  }

  loadFollowers(): void {
    const currentUser = this.userService.getCurrentUser();
    if (currentUser && currentUser.id) {
      this.sessionService.getFollowers(currentUser.id).subscribe({
        next: (response: any) => {
          const data = response.data || response;
          this.followers = Array.isArray(data) ? data : [];
          this.filterFollowers(); // Inicializa filteredFollowers
        },
        error: (err) => {
          console.error('Error al cargar seguidores:', err);
          this.followers = [];
        },
      });
    } else {
      console.error('No se pudo obtener el usuario actual');
    }
  }

  filterFollowers(): void {
    if (!this.followers || this.followers.length === 0) {
      this.filteredFollowers = [];
      return;
    }

    const term = this.searchTerm.toLowerCase();

    this.filteredFollowers = this.followers.filter((follower) =>
      follower.username?.toLowerCase().includes(term)
    );
  }

  onInviteToggle(event: any): void {
    const followerId = +event.target.value;
    if (event.target.checked) {
      if (!this.invitedUserIds.includes(followerId)) {
        this.invitedUserIds.push(followerId);
      }
    } else {
      this.invitedUserIds = this.invitedUserIds.filter(
        (id) => id !== followerId
      );
    }

    // Actualizar formulario
    this.sessionForm.patchValue({ invited_users: this.invitedUserIds });

    if (this.invitedUserIds.length > 0) {
      this.showInviteError = false;
    }
  }

  openFollowersModal(): void {
    this.searchTerm = '';
    this.filterFollowers(); // Reinicia el filtro
    this.showAllFollowersModal = true;
  }

  closeFollowersModal(): void {
    this.showAllFollowersModal = false;
  }

  onSubmit(): void {
    this.onDateChange();

    if (this.invitedUserIds.length === 0) {
      this.showInviteError = true;
      return;
    } else {
      this.showInviteError = false;
    }

    if (this.sessionForm.invalid) {
      this.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const formData = {
      name: this.sessionForm.value.name,
      game_id: this.sessionForm.value.game_id,
      session_location: this.sessionForm.value.session_location,
      session_date: this.formatDate(this.sessionForm.value.session_date),
      invited_users: this.invitedUserIds,
    };

    console.log('Datos enviados:', formData);

    this.sessionService.createSession(formData).subscribe({
      next: (response: any) => {
        this.showModal('Sesión creada exitosamente', 'success');
        setTimeout(() => {
          this.router.navigate(['/sessions']);
        }, 3000);
      },
      error: (err) => {
        // console.error('Error creating session:', err);
        this.handleError(err);
      },
      complete: () => {
        this.isLoading = false;
      },
    });
  }

  private markAllAsTouched(): void {
    Object.values(this.sessionForm.controls).forEach((control) => {
      control.markAsTouched();
    });
  }

  private handleError(err: any): void {
    const errorMessage =
      err.error?.message || err.error?.error || 'Error al crear la sesión';
    this.showModal(errorMessage, 'error');
    this.isLoading = false;
  }

  private formatDate(date: string): string {
    return new Date(date).toISOString().slice(0, 19).replace('T', ' ');
  }

  onDateChange() {
    const dateControl = this.sessionForm.get('session_date');
    if (dateControl?.value) {
      const selectedDate = new Date(dateControl.value);
      const now = new Date();

      if (selectedDate <= now) {
        dateControl.setErrors({ pastDate: true });
      } else {
        dateControl.setErrors(null);
      }
    }
  }
  showModal(message: string, type: 'success' | 'error' | 'info') {
    this.modal.show(message, type);
  }
}
