import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SessionService } from '../../services/session.service';
import { GameService } from '../../services/game.service';
import { Game } from '../../models/game';
import { UserService } from '../../services/user.service';
import { ReactiveFormsModule, FormsModule } from '@angular/forms'; 
import { CommonModule } from '@angular/common';
import { switchMap, of, forkJoin } from 'rxjs';

@Component({
  standalone: true,
  selector: 'app-sessions-edit',
  templateUrl: './sessions-edit.component.html',
  styleUrls: ['./sessions-edit.component.css'],
  imports: [
    ReactiveFormsModule,
    CommonModule,
    FormsModule 
  ]
})
export class SessionsEditComponent implements OnInit {
  sessionForm: FormGroup;
  games: Game[] = [];
  followers: any[] = [];
  filteredFollowers: any[] = [];
  invitedUserIds: number[] = [];
  showInviteError = false;
  isLoading = false;
  errorMessage: string = '';
  minDate: string;
  sessionId: number | null = null;

  searchTerm: string = '';
  showAllFollowersModal: boolean = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    public router: Router,
    private sessionService: SessionService,
    private gameService: GameService,
    private userService: UserService
  ) {
    const now = new Date();
    this.minDate = now.toISOString().slice(0, 16);

    this.sessionForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      game_id: ['', Validators.required],
      session_location: ['', [Validators.required, Validators.maxLength(200)]],
      session_date: ['', [Validators.required, this.futureDateValidator]]
    });
  }

  ngOnInit(): void {
    this.sessionId = Number(this.route.snapshot.paramMap.get('id'));

    if (!this.sessionId) {
      this.router.navigate(['/sessions']);
      return;
    }

    this.isLoading = true;

    forkJoin({
      session: this.sessionService.getSession(this.sessionId),
      games: this.gameService.getGames(),
      followers: this.loadFollowersData()
    }).subscribe({
      next: ({ session, games, followers }) => {
        const sessionData = session.data; // ✅ Aquí accedemos a los datos reales

        this.games = games;
        this.followers = Array.isArray(followers) ? followers : [];
        this.filterFollowers();

        const sessionDate = new Date(sessionData.session_date);
        if (isNaN(sessionDate.getTime())) {
          console.error('Fecha inválida:', sessionData.session_date);
          this.errorMessage = 'La fecha de la sesión es inválida.';
          this.isLoading = false;
          return;
        }

        const formattedDate = sessionDate.toISOString().slice(0, 16);

        this.sessionForm.patchValue({
          name: sessionData.name,
          game_id: sessionData.game.id,
          session_location: sessionData.session_location,
          session_date: formattedDate
        });

        this.invitedUserIds = sessionData.users?.map((user: any) => user.id) || [];

        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error cargando datos:', err);
        this.errorMessage = 'Error cargando datos de la sesión.';
        this.isLoading = false;
      }
    });
  }

  loadFollowersData() {
    const currentUser = this.userService.getCurrentUser();
    if (currentUser && currentUser.id) {
      return this.sessionService.getFollowers(currentUser.id);
    }
    return of([]);
  }

  futureDateValidator(control: AbstractControl) {
    const selectedDate = new Date(control.value);
    const now = new Date();
    return selectedDate > now ? null : { pastDate: true };
  }

  onDateChange() {
    this.sessionForm.get('session_date')?.updateValueAndValidity();
  }

  filterFollowers(): void {
    if (!this.followers || this.followers.length === 0) {
      this.filteredFollowers = [];
      return;
    }

    const term = this.searchTerm.toLowerCase();
    this.filteredFollowers = this.followers.filter(follower =>
      follower.username?.toLowerCase().includes(term)
    );
  }

  openFollowersModal(): void {
    this.searchTerm = '';
    this.filterFollowers();
    this.showAllFollowersModal = true;
  }

  closeFollowersModal(): void {
    this.showAllFollowersModal = false;
  }

  onInviteToggle(event: any): void {
    const followerId = +event.target.value;
    if (event.target.checked) {
      if (!this.invitedUserIds.includes(followerId)) {
        this.invitedUserIds.push(followerId);
      }
    } else {
      this.invitedUserIds = this.invitedUserIds.filter(id => id !== followerId);
    }

    if (this.invitedUserIds.length > 0) {
      this.showInviteError = false;
    }
  }

  onSubmit(): void {
    this.onDateChange();

    if (this.invitedUserIds.length === 0) {
      this.showInviteError = true;
      return;
    } else {
      this.showInviteError = false;
    }

    if (this.sessionForm.invalid || !this.sessionId) {
      return;
    }

    this.isLoading = true;

    const formValue = this.sessionForm.value;

    const sessionData = {
      ...formValue,
      session_date: this.formatDateForMySQL(new Date(formValue.session_date)),
      invited_users: this.invitedUserIds
    };

    this.sessionService.updateSession(this.sessionId, sessionData).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/sessions']);
      },
      error: (err) => {
        console.error('Error actualizando sesión:', err);
        this.errorMessage = 'No se pudo actualizar la sesión.';
        this.isLoading = false;
      }
    });
  }

  private formatDateForMySQL(date: Date): string {
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }
}
