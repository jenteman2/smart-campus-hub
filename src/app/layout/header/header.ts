import { NgClass } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { User } from '../../models/user';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, NgClass],
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {
  private auth = inject(AuthService);
  private router = inject(Router);

  /** Currently signed-in user. */
  get user(): User | null {
    return this.auth.user();
  }

  /** Role of the signed-in user. */
  get role(): string {
    return this.user?.role ?? '';
  }

  /** Badge color class based on role. */
  get badgeClass(): string {
    if (this.role === 'administrator') {
      return 'badge-admin';
    }
    if (this.role === 'teacher') {
      return 'badge-teacher';
    }
    return this.role === 'student' ? 'badge-student' : '';
  }

  /** Sign out and go back to the login page. */
  signOut(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
