// Authors: Daniel Martinez, Ahsan Shabbir, Emiliano Carrizo 

import {
  Component,
  EventEmitter,
  OnInit,
  Output,
  OnDestroy,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../../../services/user.service';
import { BuscadorUsersProfilesComponent } from '../../buscador-users-profiles/buscador-users-profiles.component';
import { Subscription, interval } from 'rxjs';
import { User } from '../../../models/user';
import { NotificationService } from '../../../services/notification.service';
import { switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-navbarlogged',
  standalone: true,
  imports: [RouterLink, BuscadorUsersProfilesComponent],
  templateUrl: './navbarlogged.component.html',
  styleUrl: './navbarlogged.component.css',
})
export class NavbarloggedComponent implements OnInit, OnDestroy {
  // Component variables
  @Output() isLogged: EventEmitter<boolean> = new EventEmitter<boolean>();
  public currentUser: User | null = null;
  private subscriptions = new Subscription();
  unreadNotifications = 0;
  baseUrl: string = 'http://localhost:8000/';

  // Component constructor
  constructor(
    private userService: UserService,
    private router: Router,
    private notificationService: NotificationService
  ) {}

  /**
   * Initializes the component, sets the current user, and starts polling for unread notifications.
   */
  ngOnInit(): void {
    this.subscriptions.add(
      this.userService.currentUser$.subscribe((user) => {
        this.currentUser = user;
        if (user) {
          this.loadUnreadCount();
          this.startPolling();
        }
      })
    );
  }

  /**
   * Retrieves the current unread notifications count from the service.
   */
  loadUnreadCount(): void {
    this.subscriptions.add(
      this.notificationService.getUnreadCount().subscribe({
        next: (count) => {
          this.unreadNotifications = count;
        },
        error: (err) => console.error('Error al obtener conteo:', err),
      })
    );
  }

  /**
   * Starts polling the unread notifications count every 30 seconds.
   */
  startPolling(): void {
    this.subscriptions.add(
      interval(30000)
        .pipe(switchMap(() => this.notificationService.getUnreadCount()))
        .subscribe((count) => {
          this.unreadNotifications = count;
        })
    );
  }

  /**
   * Cleans up all subscriptions on component destroy.
   */
  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  /**
   * Logs out the current user and reloads the application.
   */
  logout(): void {
    this.userService.logout().subscribe(() => {
      this.currentUser = null;
      this.isLogged.emit(false);
      this.router.navigate(['']).then(() => window.location.reload());
    });
  }
}
