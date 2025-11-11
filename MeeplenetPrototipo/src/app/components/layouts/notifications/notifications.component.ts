import { NgClass } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [NgClass],
  templateUrl: './notifications.component.html',
  styleUrl: './notifications.component.css'
})
export class NotificationsComponent {

  @Input() message: string = '';
  @Input() type: 'success' | 'error' | 'info' = 'info';
  visible: boolean = false;

  show(message: string, type: 'success' | 'error' | 'info' = 'info')
  {
    this.message = message;
    this.type = type;
    this.visible = true;

    setTimeout(() => {
      this.visible = false;
    }, 2000);
  }
}
