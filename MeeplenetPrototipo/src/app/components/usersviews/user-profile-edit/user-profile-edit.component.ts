import { Component, OnInit, ViewChild } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { UserService } from '../../../services/user.service';
import { PageTitleComponent } from '../../layouts/page-title/page-title.component';
import { CommonModule } from '@angular/common';
import { NotificationsComponent } from '../../layouts/notifications/notifications.component';
import { NgxPaginationModule } from 'ngx-pagination';

@Component({
  selector: 'app-user-profile-ed',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    PageTitleComponent,
    CommonModule,
    NotificationsComponent,
    NgxPaginationModule
  ],
  templateUrl: './user-profile-edit.component.html',
  styleUrls: ['./user-profile-edit.component.css'],
})
export class UserProfileEditComponent implements OnInit {
  baseUrl: string = 'http://localhost:8000/';
  selectedFile: File | null = null;
  @ViewChild(NotificationsComponent) modal!: NotificationsComponent;

availableCovers = [
  'p1.png', 'p2.png', 'p3.png', 'p4.png', 'p5.png', 'p6.png',
  'p7.png', 'p8.png', 'p9.png', 'p10.png', 'p11.png', 'p12.png',
  'p13.png', 'p14.png', 'p15.png', 'p16.png', 'p17.png', 'p18.png',
  'p19.png', 'p20.png', 'p21.png', 'p22.png', 'p23.png', 'p24.png', 
];

  showCoverSelector = false;

  selectedImage: string = '';

page: number = 1;
itemsPerPage: number = 6;

  // Components variables
  currentUser: any;
  id: FormControl;
  username: FormControl;
  email: FormControl;
  birthday: FormControl;
  bio: FormControl;
  avatar: FormControl;

  // Update form group
  updateForm: FormGroup;

  constructor(public userService: UserService) {
    this.id = new FormControl('');
    this.username = new FormControl('');
    this.email = new FormControl('');
    this.birthday = new FormControl('');
    this.bio = new FormControl('');
    this.avatar = new FormControl('');

    // Crear el formulario
    this.updateForm = new FormGroup({
      id: new FormControl(''),
      username: new FormControl(''),
      email: new FormControl(''),
      birthday: new FormControl(''),
      bio: new FormControl(''),
      avatar: new FormControl(''),
    });
  }

  /**
   * Initializes the component by loading the current user and setting up the form.
   */
  ngOnInit(): void {
    this.currentUser = this.userService.getCurrentUser();

    const userId = this.currentUser.id;
    if (userId) {
      this.getUser(+userId);
    }

    this.updateForm = new FormGroup({
      id: new FormControl(''),
      username: new FormControl('', [
        Validators.required,
        Validators.maxLength(255),
        Validators.pattern(/^[a-zA-Z0-9_]+$/),
      ]),
      email: new FormControl('', [
        Validators.required,
        Validators.email,
        Validators.maxLength(255),
      ]),
      birthday: new FormControl('', [Validators.required]),
      bio: new FormControl('', [Validators.maxLength(255)]),
      avatar: new FormControl(''),
    });
  }

  /**
   * Retrieves user data by ID and populates the update form.
   * @param id User ID to fetch.
   */
  getUser(id: number): void {
    this.userService.getUserById(id).subscribe({
      next: (data) => {
        this.currentUser = data;
        this.updateForm.patchValue({
          id: this.currentUser.id,
          username: this.currentUser.username,
          email: this.currentUser.email,
          birthday: this.currentUser.birthday,
          bio: this.currentUser.bio,
          avatar: this.currentUser.avatar,
        });
        console.log('User data:', this.currentUser);
      },
      error: (err) => {
        console.error('Error fetching user:', err);
      },
    });
  }

  /**
   * Submits the updated user data if the form is valid.
   */
  updateUser(): void {
    if (this.updateForm.valid) {
      console.log('Updating user:', this.updateForm.value);
      const userId = this.currentUser.id;
      this.userService.updateUser(userId, this.updateForm.value).subscribe({
        next: (data) => {
          this.showModal('¡Usuario actualizado correctamente!', 'success');
        },
        error: (error) => {
          // console.error('Error updating user:', error);
          if (error.error.errors && error.error.errors.email) {
            this.showModal(error.error.errors.email[0], 'error');
          } else {
            this.showModal('Hubo un error al actualizar el usuario.', 'error');
          }
        },
      });
    } else {
      console.log('Form is not valid');
      this.showModal('El formulario no es valido', 'info')
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
    }
  }

  uploadAvatar(): void {
    if (!this.selectedFile) {
      this.showModal('No se ha seleccionado ninguna imagen', 'error');
      return; // Esto evita que el flujo siga ejecutándose si no hay archivo
    }

    if (this.selectedFile && this.currentUser?.id) {
      this.userService
        .changeAvatar(this.currentUser.id, this.selectedFile)
        .subscribe({
          next: (res) => {
            this.showModal('Avatar actualizado correctamente', 'success');
            // Recargar usuario para mostrar el nuevo avatar
            this.getUser(this.currentUser.id);
          },
          error: (err) => {
            console.error('Error al subir avatar', err);
            this.showModal(
              'Error al subir avatar (Formato no válido o tamaño excesivo)', 'error'
            );
          },
        });
    }
  }

  changeCover() {
    if (!this.selectedImage) {
      this.showModal('Selecciona una imagen de portada primero.', 'info');
      return;
    }

    const userId = this.currentUser?.id;

    this.userService.updateCover(userId, this.selectedImage).subscribe({
      next: (response) => {
        console.log('Portada actualizada:', response);
        this.showModal('¡Portada actualizada correctamente!', 'success');
        this.getUser(userId); // Recargar para mostrarla actualizada si es necesario
      },
      error: (error) => {
        console.error('Error al actualizar portada:', error);
        this.showModal('Error al actualizar la portada', 'error');
      },
    });
  }

  showModal(message: string, type: 'success' | 'error' | 'info') {
    this.modal.show(message, type);
  }
}
