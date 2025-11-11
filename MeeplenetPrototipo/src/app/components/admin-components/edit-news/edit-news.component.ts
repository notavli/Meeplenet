import { Component } from '@angular/core';
import { NewsService } from '../../../services/news.service';
import { AngularEditorModule } from '@kolkov/angular-editor';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { UserService } from '../../../services/user.service';
import { ActivatedRoute, RouterLink,Router } from '@angular/router';
import { LoadingComponent } from '../../layouts/loading/loading.component';


// Component to edit an existing news article
// This component allows administrators to edit an existing news article in the database

// Uses a rich text editor to edit the content of the news article (kolkov/angular-editor)


@Component({
  selector: 'app-edit-news',
  standalone: true,
  imports: [AngularEditorModule, FormsModule, ReactiveFormsModule,LoadingComponent],
  templateUrl: './edit-news.component.html',
  styleUrl: './edit-news.component.css'
})
export class EditNewsComponent {
  isLoading: boolean = true;

  htmlContent: string = ''; // Variable para almacenar el contenido del editor
  title: string = ''; // Título de la noticia
  imageFile: File | null = null; // Para manejar el archivo de la imagen
  newsId!: number;

// Angular Editor has different configuration options
// You can customize the settings according to your needs
// for example, we have removed subscript and superscript, and set four specific fonts


  editorConfig: AngularEditorConfig = {
    editable: true,
    spellcheck: true,
    height: 'auto',
    minHeight: '0',
    maxHeight: 'auto',
    width: 'auto',
    minWidth: '0',
    translate: 'yes',
    enableToolbar: true,
    showToolbar: true,
    placeholder: 'Enter text here...',
    defaultParagraphSeparator: '',
    defaultFontName: '',
    defaultFontSize: '',
    fonts: [
      { class: 'arial', name: 'Arial' },
      { class: 'times-new-roman', name: 'Times New Roman' },
      { class: 'calibri', name: 'Calibri' },
      { class: 'comic-sans-ms', name: 'Comic Sans MS' }

    ],
    customClasses: [
      { name: 'quote', class: 'quote' },
      { name: 'redText', class: 'redText' },
      { name: 'titleText', class: 'titleText', tag: 'h1' },
    ],
    uploadUrl: 'http://localhost:8000/api/upload-image',
    uploadWithCredentials: false,
    sanitize: true,
    toolbarPosition: 'top',
    toolbarHiddenButtons: [
      ['backgroundColor'],  
      ['subscript'],         
      ['superscript'],
      ['indent', 'outdent']
      
      
    ],

  };

  constructor(private route:ActivatedRoute, private newsService: NewsService, public userService: UserService,private router: Router) {}



  ngOnInit() {
    if (!this.userService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    this.newsId = Number(this.route.snapshot.params['id']);
    this.getNews(this.newsId);
  
  }

  getNews(id: number) {
    this.newsService.getNewsById(id).subscribe({
      next: (response) => {
        this.htmlContent = response.body;
        this.title = response.title;
        // Si usas imagen, también puedes guardar la ruta o lo que necesites
        // this.imageUrl = response.image;
        this.isLoading = false;

      },
      error: (error) => {
        console.error('Error al obtener la noticia:', error);
        this.isLoading = false;

      }
    });
  }
  

  updateNews() {
    const currentUser = this.userService.getCurrentUser(); 
    
    const updatedNews = {
      title: this.title,
      body: this.htmlContent,
      user_id: currentUser?.id, 
    };
    
    this.newsService.updateNews(this.newsId, updatedNews).subscribe({
      next: (response) => {
        console.log('Noticia actualizada correctamente:', response);
        alert("Noticia actualizada");
        this.isLoading = false;

      },
      error: (error) => {
        console.error('Error al actualizar la noticia:', error);
      }
    });
  }
  
  
  

}
