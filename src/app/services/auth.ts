import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { User, UserRole } from '../models/user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/users';

  /** Currently signed-in user (a small reactive state holder). */
  user = signal<User | null>(null);

  /** Restore the user from the browser on startup. */
  constructor() {
    const stored = localStorage.getItem('campusUser');
    if (stored) {
      this.user.set(JSON.parse(stored) as User);
    }
  }

  /** Verify credentials against json-server. */
  login(email: string, password: string): Observable<User[]> {
    return this.http.get<User[]>(
      `${this.apiUrl}?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`
    );
  }

  /** Save the signed-in user in memory and in the browser. */
  setUser(user: User): void {
    this.user.set(user);
    localStorage.setItem('campusUser', JSON.stringify(user));
  }

  /** Sign out the current user. */
  logout(): void {
    this.user.set(null);
    localStorage.removeItem('campusUser');
  }

  /** Whether a user is signed in. */
  isLoggedIn(): boolean {
    return this.user() !== null;
  }

  /** Whether the signed-in user has the given role. */
  hasRole(role: UserRole): boolean {
    return this.user()?.role === role;
  }
}
