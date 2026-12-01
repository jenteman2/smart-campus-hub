import { NgClass } from '@angular/common';
import { Component, effect, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { User } from '../../models/user';
import { AuthService } from '../../services/auth';
import { ReservationApi } from '../../services/reservation-api';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, NgClass],
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {
  private auth = inject(AuthService);
  private router = inject(Router);
  private reservationApi = inject(ReservationApi);

  constructor() {
    effect(() => {
      if (this.auth.user()?.role === 'administrator') {
        this.reservationApi.getReservations().subscribe({ error: () => {} });
      }
    });
  }

  get user(): User | null {
    return this.auth.user();
  }

  get role(): string {
    return this.user?.role ?? '';
  }

  get pendingCount(): number {
    return this.reservationApi.pendingCount();
  }

  get badgeClass(): string {
    if (this.role === 'administrator') {
      return 'badge-admin';
    }
    if (this.role === 'teacher') {
      return 'badge-teacher';
    }
    return this.role === 'student' ? 'badge-student' : '';
  }

  signOut(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
