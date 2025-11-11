import { Component, ViewChild } from '@angular/core';
import { PageTitleComponent } from '../layouts/page-title/page-title.component';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { NgClass } from '@angular/common';
import { ContactService } from '../../services/contact.service';
import { NotificationsComponent } from "../layouts/notifications/notifications.component";

@Component({
  selector: 'app-contact-form',
  standalone: true,
  imports: [PageTitleComponent, ReactiveFormsModule, NgClass, NotificationsComponent],
  templateUrl: './contact-form.component.html',
  styleUrl: './contact-form.component.css',
})
export class ContactFormComponent {
  // Component variables
  @ViewChild(NotificationsComponent) modal!: NotificationsComponent;
  // Component form
  contactForm: FormGroup;

  // Component constructor
  constructor(private fb: FormBuilder, private contactService: ContactService) {
    this.contactForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      subject: ['', [Validators.required]],
      message: [
        '',
        [
          Validators.required,
          Validators.minLength(10),
          Validators.maxLength(250),
        ],
      ],
      check: [false, [Validators.requiredTrue]],
    });
  }

  /**
   * If the contact form is valid send the message
   */
  onSubmit() {
    if (this.contactForm.valid) {
      this.contactService.sendContactForm(this.contactForm.value).subscribe({
        next: () => this.showModal('Mensaje enviado correctamente', 'success'),
        error: (err) => {
          // console.error('Error:', err);
          this.showModal('Error al enviar el mensaje', 'error');
        },
      });
    } else {
      this.contactForm.markAllAsTouched();
    }
  }

  showModal(message: string, type: 'success' | 'error' | 'info') {
    this.modal.show(message, type);
  }
}
