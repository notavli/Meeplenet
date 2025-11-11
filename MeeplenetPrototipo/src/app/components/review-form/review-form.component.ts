import { Component, Input, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReviewService, Review } from '../../services/review.service';
import { UserService } from '../../services/user.service';
import { NotificationsComponent } from '../layouts/notifications/notifications.component';

@Component({
  selector: 'app-review-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule,NotificationsComponent],
  templateUrl: './review-form.component.html',
  styleUrls: ['./review-form.component.css']
})
export class ReviewFormComponent implements OnInit {
  @ViewChild(NotificationsComponent) modal!: NotificationsComponent;

  @Input() gameId!: number;

  reviewForm: FormGroup;
  rating: FormControl;
  review_text: FormControl;

  message: string = '';
  stars: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  userReview: Review | null = null;
  hasReview: boolean = false;
  isEditing: boolean = false;
 
  constructor(
    private reviewService: ReviewService,
    private userService: UserService
  ) {
     

    this.rating = new FormControl('', [Validators.required, Validators.min(1), Validators.max(10)]);
    this.review_text = new FormControl('', [Validators.maxLength(500)]);

    this.reviewForm = new FormGroup({
      rating: this.rating,
      review_text: this.review_text
    });
  }

  ngOnInit(): void {
    this.loadUserReview();
  }


  ngOnChanges(changes: SimpleChanges): void {
    if (changes['gameId'] && !changes['gameId'].firstChange) {
      console.log('Cambio de juego detectado en review-form. gameId:', this.gameId);
      this.loadUserReview();
    }
  }
  
  
  //esta funcion es solo para solucionar un problema que había en el que al crear una review no
  //se veían los datos en la ficha de la review del usuario justo después de darle a enviar
  loadUserReview(): void {
    this.userReview = null;
    this.hasReview = false;
    this.reviewForm.reset();
  
    const currentUser = this.userService.getCurrentUser();
    if (currentUser && currentUser.id !== undefined) {
      this.reviewService.getReviewsByUser(currentUser.id).subscribe(reviews => {
        const existingReview = reviews.find((r: Review) => r.game_id === this.gameId);
        if (existingReview) {
          this.userReview = existingReview;
          this.hasReview = true;
          this.rating.setValue(existingReview.rating);
          this.review_text.setValue(existingReview.review_text);
        }
      });
    }
  }
  

  setRating(value: number): void {
    this.rating.setValue(value);
  }

  isStarFilled(index: number): boolean {
    return index < this.rating.value;
  }

  postOrUpdateReview(): void { //LOS MENSAJES HAY QUE CAMBIARLOS POR NOTIFICACIONES MEJORES
    if (this.reviewForm.invalid) {
      this.message = "Por favor, completa todos los campos correctamente.";
      window.alert(this.message);
      return;
    }
  
    const formData = {
      game_id: this.gameId,
      rating: this.rating.value,
      review_text: this.review_text.value
    };
  
    if (this.userReview && this.isEditing) {
      // Actualizar reseña existente
      this.reviewService.updateReview(this.userReview.id!, {
        rating: formData.rating,
        review_text: formData.review_text
      }).subscribe({
        next: () => {
          this.message = "Reseña actualizada";
          this.isEditing = false;
          this.loadUserReview(); 
          this.modal.show(this.message, 'success');

          
          setTimeout(() => { 
            this.message = '';
          }, 3000); 
        },
        error: () => {
          this.message = "Error al actualizar la reseña ";
          window.alert(this.message);
          setTimeout(() => {
            this.message = '';
          }, 3000); 
        }
      });
    } else {
      // Crear nueva reseña
      this.reviewService.createReview(formData).subscribe({
        next: () => {
          this.loadUserReview(); 
          this.reviewForm.reset();
          this.isEditing = false; 
          this.message = "Reseña creada";
          this.modal.show(this.message, 'success');
        },
        error: () => {
          this.message = "Error al crear la reseña ";
          window.alert(this.message);
        }
      });
    }
  }
  

  deleteReview(): void {
    if (this.userReview?.id) {
      this.reviewService.deleteReview(this.userReview.id).subscribe({
        next: (response) => {
          this.message = "Reseña eliminada";
          this.modal.show(this.message, 'success');
          console.log('Reseña eliminada correctamente', response);
          // Recargamos las reseñas y  reiniciamos el formulario
          this.userReview = null; 
          this.hasReview = false; 
          this.reviewForm.reset(); 
          this.loadUserReview(); 
        },
        error: (err) => {
          alert('Error al eliminar la reseña');
          console.error('Error al eliminar la reseña', err);
        }
      });
    }
  }
  
  


  enableEdit(): void {
    this.isEditing = true;
    if (this.userReview) {
      this.rating.setValue(this.userReview.rating);
      this.review_text.setValue(this.userReview.review_text);
    }
  }

  cancelEdit(): void {
    this.isEditing = false;
    if (this.userReview) {
      this.rating.setValue(this.userReview.rating);
      this.review_text.setValue(this.userReview.review_text);
    }
  }
}
