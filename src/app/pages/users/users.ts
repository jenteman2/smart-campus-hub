import { NgClass } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { User, UserRole } from '../../models/user';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-users',
  imports: [FormsModule, NgClass],
  styleUrl: './users.css',
  templateUrl: './users.html',
})
export class Users {
  private auth = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  users: User[] = [];
  name = '';
  email = '';
  password = '';
  message = '';
  typeMessage = '';

  constructor() {
    this.loadUsers();
  }

  loadUsers(): void {
    this.auth.getUsers().subscribe({
      next: (data: User[]) => {
        this.users = data;
        this.cdr.markForCheck();
      },
      error: () => {
        this.typeMessage = 'error';
        this.message = 'Unable to load accounts. Please start json-server.';
        this.cdr.markForCheck();
      }
    });
  }

  roleClass(role: UserRole): string {
    if (role === 'administrator') return 'badge-admin';
    if (role === 'teacher') return 'badge-teacher';
    return 'badge-student';
  }

  addTeacher(f: NgForm): void {
    if (f.invalid) {
      return;
    }

    this.message = '';
    const cleanEmail = this.email.trim().toLowerCase();

    this.auth.getUsers().subscribe({
      next: (data: User[]) => {
        if (data.some((user: User) => user.email.toLowerCase() === cleanEmail)) {
          this.typeMessage = 'error';
          this.message = 'An account with this email already exists.';
          this.cdr.markForCheck();
          return;
        }

        const name = this.name.trim() || cleanEmail.split('@')[0].replace(/[._-]+/g, ' ');

        this.auth.createUser({
          name,
          email: cleanEmail,
          password: this.password,
          role: 'teacher'
        }).subscribe({
          next: () => {
            this.typeMessage = 'success';
            this.message = 'Teacher account created successfully.';
            this.name = '';
            this.email = '';
            this.password = '';
            f.resetForm();
            this.loadUsers();
            this.cdr.markForCheck();
          },
          error: () => {
            this.typeMessage = 'error';
            this.message = 'Unable to create the teacher account.';
            this.cdr.markForCheck();
          }
        });
      },
      error: () => {
        this.typeMessage = 'error';
        this.message = 'Server unavailable. Please start json-server.';
        this.cdr.markForCheck();
      }
    });
  }

  canDelete(user: User): boolean {
    return user.role !== 'administrator' && user.id !== this.auth.user()?.id;
  }

  deleteUser(user: User): void {
    if (!this.canDelete(user) || !confirm(`Delete the account of "${user.name}"? Their courses and announcements will remain in the system.`)) {
      return;
    }

    this.auth.deleteUser(user.id).subscribe({
      next: () => {
        this.typeMessage = 'success';
        this.message = 'Account deleted successfully.';
        this.loadUsers();
        this.cdr.markForCheck();
      },
      error: () => {
        this.typeMessage = 'error';
        this.message = 'Unable to delete the account.';
        this.cdr.markForCheck();
      }
    });
  }
}
