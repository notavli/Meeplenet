import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UpdateNavbarService {

  constructor() { }

  private isLoggedSubject = new BehaviorSubject<boolean>(false);
  public isLogged$ = this.isLoggedSubject.asObservable();

  setLoginStatus(status: boolean) {
    this.isLoggedSubject.next(status);
  }

  getLoginStatus(): boolean {
    return this.isLoggedSubject.value;
  }
}
