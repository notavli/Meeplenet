import { Component, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NewsService } from '../../../services/news.service';
import { DatePipe } from '@angular/common';
import { LoadingComponent } from '../../layouts/loading/loading.component';
import { UserService } from '../../../services/user.service';

@Component({
  selector: 'app-new-file',
  standalone: true,
  imports: [DatePipe, LoadingComponent],
  templateUrl: './new-file.component.html',
  styleUrl: './new-file.component.css',
  encapsulation: ViewEncapsulation.None
})
export class NewFileComponent {
  isLoading: boolean = true;
  newsId!: number;
  newsItem: any;
  likeStatus: 'liked' | 'not_liked' | 'error' | null = null;

  constructor(
    private route: ActivatedRoute,
    private newsService: NewsService,
    private router: Router,
    public userService: UserService
  ) {}

  ngOnInit(): void {
    // Seguridad: redirigir si no está logueado
    if (!this.userService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.newsId = Number(this.route.snapshot.paramMap.get('id'));
    
    this.newsService.getNewsById(this.newsId).subscribe({
      next: (data) => {
        this.newsItem = data;
        this.isLoading = false;

        // Verificar si el usuario ya dio like
        this.newsService.hasUserLiked(this.newsId).subscribe({
          next: (liked) => {
            this.likeStatus = liked ? 'liked' : 'not_liked';
          },
          error: (err) => {
            console.error('Error al comprobar like:', err);
            this.likeStatus = 'error';
          }
        });
      },
      error: (err) => console.error('Error al cargar noticia:', err)
    });
  }

  likeNews(): void {
    this.newsService.likeNews(this.newsId).subscribe({
      next: (res) => {
        this.likeStatus = 'liked';
        console.log(res.message);
      },
      error: (err) => {
        console.error(err);
        this.likeStatus = 'error';
      }
    });
  }

  unlikeNews(): void {
    this.newsService.unlikeNews(this.newsId).subscribe({
      next: (res) => {
        this.likeStatus = 'not_liked';
        console.log(res.message);
      },
      error: (err) => {
        console.error(err);
        this.likeStatus = 'error';
      }
    });
  }
}
