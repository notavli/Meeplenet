import { CommonModule, DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink,Router } from '@angular/router';
import { NewsService } from '../../../services/news.service';
import { UserService } from '../../../services/user.service';
import { LoadingComponent } from '../../layouts/loading/loading.component';

@Component({
  selector: 'app-blog-main',
  standalone: true,
  imports: [RouterLink, FormsModule,CommonModule,DatePipe,LoadingComponent],
  templateUrl: './blog-main.component.html',
  styleUrl: './blog-main.component.css'
})
export class BlogMainComponent {

constructor(public newsService: NewsService,private router: Router,public userService: UserService,) {}
isLoading: boolean = true;

api_url = 'http://localhost:8000/storage/';

  ngOnInit(): void {
    if (!this.userService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    this.getNews()
  }

getNews() {
  this.newsService.getAllNews().subscribe({
    next: (data) => {
      console.log(data);  // log del compañero
      this.newsService.news = data;
      this.isLoading = false;

      // Contar likes por cada noticia (tu parte)
      this.newsService.news.forEach(news => {
        this.newsService.getLikesCount(news.id).subscribe({
          next: (likesCount) => {
            news.likesCount = likesCount;
          },
          error: (err) => console.error('Error al obtener likes:', err)
        });
      });
    },
    error: (e) => {
      console.error('Error al cargar noticias:', e);  // fusión de ambos
      this.isLoading = false;
    }
  });
}



}
