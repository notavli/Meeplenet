import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UserService } from '../../../services/user.service';
import { UserFollowServiceService } from '../../../services/user-follow-service.service';
import { User } from '../../../models/user';
import { RouterLink } from '@angular/router';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-user-profile-follows',
  standalone: true,
  imports: [RouterLink, NgClass],
  templateUrl: './user-profile-follows.component.html',
  styleUrl: './user-profile-follows.component.css',
})
export class UserProfileFollowsComponent implements OnInit {
  currentUser: User | null = null;
  selectedUserId!: number;
  follows: User[] = [];
  top3follows: User[] = [];
  
  baseUrl: string = 'http://localhost:8000/';

  @Input() optionTab: string = '';
  @Input() isLoading: boolean = true;
  @Output() loadingComplete: EventEmitter<void> = new EventEmitter<void>();

  constructor(
    private userService: UserService,
    private followService: UserFollowServiceService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.currentUser = this.userService.getCurrentUser();
  
    if (!this.currentUser) {
      console.error('No hay usuario logueado');
      return;
    }

    // Suscribirse a los cambios en el parámetro de la URL
    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');
      if (idParam) {
        this.selectedUserId = +idParam;
        console.log('Perfil seleccionado ID:', this.selectedUserId);
        this.loadFollowers(this.selectedUserId);
      }
    });
  }

  loadFollowers(userId: number) {
    this.followService.getFollowing(userId).subscribe({
      next: (follows) => {
        this.follows = follows ?? [];
        console.log('Follows:', this.follows);
      },
      error: (err) => {
        console.error('Error al cargar seguidores:', err);
      },
      complete: () => {
        this.top3follows = this.getRandomFollowers(this.follows, 3);
        this.loadingComplete.emit();
      }
    });
  }

  getRandomFollowers(arr: User[], count: number): User[] {
    const randomUsers = [...arr].sort(() => Math.random() - 0.5);
    return randomUsers.slice(0, count);
  }
}
