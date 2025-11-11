import { Component } from '@angular/core';
import { NewsService } from '../../../services/news.service';
import { AngularEditorModule } from '@kolkov/angular-editor';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { UserService,} from '../../../services/user.service';
import { CommonModule } from '@angular/common';
import { LoadingComponent } from '../../layouts/loading/loading.component';
import { RouterLink,Router } from '@angular/router';


//PUBLICAR NOTICIA

// The name gestion-blogs is a bit misleading, as this component does not manage the news,
// but rather allows administrators to create a new news article in the database.
// However, it has been left as is because changing it at this stage could cause errors in the routing system.

// This component allows administrators to create a new news article in the database
// through a form and the rich text editor.



@Component({
  selector: 'app-gestion-blogs',
  standalone: true,
  imports: [AngularEditorModule, FormsModule, ReactiveFormsModule,CommonModule,RouterLink,LoadingComponent],
  templateUrl: './gestion-blogs.component.html',
  styleUrls: ['./gestion-blogs.component.css']
})
export class GestionBlogsComponent {
  htmlContent: string = ''; // Variable para almacenar el contenido del editor
  title: string = ''; // Título de la noticia
  isNewsCreated = false;

  isLoading: boolean = true;

  createdNewsId: number | null = null; // Guardará la ID de la noticia recién creada
  newsImageUrl: string | null = null;  // Variable para almacenar la URL de la imagen

  imageFile: File | null = null; // Para manejar el archivo de la imagen
  previewUrl: string | null = null;

  editorConfig: AngularEditorConfig = {
    editable: true,
    spellcheck: true,
    height: 'auto',
    minHeight: '250px',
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
  uploadStatus: string | undefined;

  constructor(private newsService: NewsService, public userService: UserService,private router: Router,) {}
  ngOnInit(): void {
    if (!this.userService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

  }

  // Método para manejar la subida de la imagen
  onImageUpload(event: any) {
    const file = event.target.files[0];
    if (file) {
      const formData = new FormData();
      formData.append('image', file);

      this.newsService.uploadImage(formData).subscribe((response: any) => {
        const imageUrl = response.imageUrl; // La URL de la imagen subida
        // Insertamos la URL de la imagen en el contenido del editor
        this.htmlContent += `<img src="${imageUrl}" alt="Uploaded Image" />`;
      });
    }
  }

  // Método para crear una nueva noticia
  createNews() {

    if (!this.title.trim()) {
      alert('⚠️ Debes escribir un título para la noticia antes de crearla.');
      return;
    }
    const currentUser = this.userService.getCurrentUser();
    
    // Datos de la noticia
    const newsData = {
      title: this.title,   // Titulo de la noticia
      body: this.htmlContent,  // El contenido de la noticia
      user_id: currentUser?.id
    };

    // Creamos la noticia
    this.newsService.createNews(newsData).subscribe(response => {
      console.log('Noticia creada con éxito:', response);
      this.isNewsCreated = true; // Cambiar el estado para ocultar el editor
      this.createdNewsId = response.id;
      alert("Noticia creada");
    });
  }



  
  // Guardar el archivo seleccionado
  onNewsImageSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;
  
    this.imageFile = file;
  
    // Crear vista previa
    const reader = new FileReader();
    reader.onload = () => {
      this.previewUrl = reader.result as string;
    };
    reader.readAsDataURL(file);
  }
// Subir la imagen una vez creada la noticia
uploadNewsImage() {
  if (!this.imageFile || !this.createdNewsId) {
    this.uploadStatus = '⚠️ Selecciona una imagen antes de subir.';
    return;
  }

  const formData = new FormData();
  formData.append('image', this.imageFile);

  this.newsService.uploadHeaderImage(this.createdNewsId, formData).subscribe({
    next: (res: any) => {
      this.newsImageUrl = res.image_path;
      this.uploadStatus = '✅ Imagen subida correctamente.';
    },
    error: (err) => {
      console.error(err);
      this.uploadStatus = '❌ Error al subir la imagen.';
    }
  });
}

  
}
