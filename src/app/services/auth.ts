import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { User, UserRole } from '../models/user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/users';

  user = signal<User | null>(null);

  constructor() {
    const stored = localStorage.getItem('campusUser');
    if (stored) {
      try {
        this.user.set(JSON.parse(stored) as User);
      } catch {
        localStorage.removeItem('campusUser');
      }
    }
  }

  login(email: string, password: string): Observable<User[]> {
    return this.http.get<User[]>(
      `${this.apiUrl}?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`
    );
  }

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl);
  }

  createUser(user: Omit<User, 'id'>): Observable<User> {
    return this.http.post<User>(this.apiUrl, user);
  }

  updateUser(user: User): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/${user.id}`, user);
  }

  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  setUser(user: User): void {
    this.user.set(user);
    localStorage.setItem('campusUser', JSON.stringify(user));
  }

  logout(): void {
    this.user.set(null);
    localStorage.removeItem('campusUser');
  }

  isLoggedIn(): boolean {
    return this.user() !== null;
  }

  hasRole(role: UserRole): boolean {
    return this.user()?.role === role;
  }
}
