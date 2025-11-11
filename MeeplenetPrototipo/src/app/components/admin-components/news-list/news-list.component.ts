import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink,Router } from '@angular/router';
import { NewsService } from '../../../services/news.service';
import { CommonModule, DatePipe } from '@angular/common';
import { UserService } from '../../../services/user.service';
import { LoadingComponent } from '../../layouts/loading/loading.component';

// Component to list administrator news
// This component allows administrators to view the list of existing news articles in the database


@Component({
  selector: 'app-news-list',
  standalone: true,
  imports: [RouterLink, FormsModule,CommonModule,DatePipe,LoadingComponent],
  templateUrl: './news-list.component.html',
  styleUrl: './news-list.component.css'
})
export class NewsListComponent implements OnInit {
  isLoading: boolean = true;
api_url = 'http://localhost:8000/storage/';


constructor(public newsService: NewsService,private router: Router,public userService: UserService) {}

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
        console.log(data);
        this.newsService.news = data;
        this.isLoading = false;

      },error:(e)=>{
        console.log(e);
      } 


    })

  }


  deleteNews(id: number) {
    if (confirm('¿Estás seguro de que deseas eliminar esta noticia?')) {
      this.newsService.deleteNews(id).subscribe({
        next: (response) => {
          console.log('Noticia eliminada:', response);
          // Eliminar la noticia del array de noticias local
          this.newsService.news = this.newsService.news.filter(news => news.id !== id);
        },
        error: (error) => {
          console.error('Error al eliminar la noticia:', error);
        }
      });
    }
  }
  



}
