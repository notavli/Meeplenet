import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { Review, ReviewService } from '../../services/review.service';
import { CommonModule } from '@angular/common';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-games-reviews',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './games-reviews.component.html',
  styleUrl: './games-reviews.component.css'
})
export class GamesReviewsComponent implements OnInit{

  @Input() gameId!: number;
  reviews: Review[] = [];
  errorMessage: string = '';
  usernames: { [userId: number]: string } = {};

  constructor(private reviewService: ReviewService,
    private userService: UserService
  ) { }


  ngOnInit(): void {
    if (this.gameId) {
      this.loadReviews();
    }  
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['gameId'] && this.gameId) {
      this.loadReviews(); // Recargar reseñas cuando gameId cambie
    }
  }

  loadReviews(): void {
    this.reviewService.getReviewsByGame(this.gameId).subscribe({
      next: (res) => {
        this.reviews = res;
        this.loadUsernames();
      },
      error: (err) => {
        this.errorMessage = 'Error al cargar las reseñas.';
        console.error(err);
      }
    });
  }

  loadUsernames(): void {
    const uniqueUserIds = [...new Set(this.reviews.map(r => r.user_id))];
    uniqueUserIds.forEach(userId => {
      this.userService.getUserById(userId).subscribe({
        next: (user) => {
          this.usernames[userId] = user.username;
        },
        error: (err) => {
          this.usernames[userId] = 'Desconocido';
        }
      }); 
    });
  }


}
