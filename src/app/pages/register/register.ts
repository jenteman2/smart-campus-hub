import { NgClass } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CourseLevel, COURSE_LEVELS } from '../../models/course';
import { User } from '../../models/user';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-register',
  imports: [FormsModule, NgClass, RouterLink],
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {
  private auth = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  name = '';
  email = '';
  password = '';
  confirmPassword = '';
  year = '';
  levels: CourseLevel[] = COURSE_LEVELS;
  message = '';
  typeMessage = '';

  constructor() {
    if (this.auth.isLoggedIn()) {
      this.router.navigate(['/home']);
    }
  }

  register(f: NgForm): void {
    if (f.invalid) {
      return;
    }

    this.message = '';

    if (this.password !== this.confirmPassword) {
      this.typeMessage = 'error';
      this.message = 'Passwords do not match.';
      return;
    }

    const cleanEmail = this.email.trim().toLowerCase();

    this.auth.getUsers().subscribe({
      next: (users: User[]) => {
        if (users.some((user: User) => user.email.toLowerCase() === cleanEmail)) {
          this.typeMessage = 'error';
          this.message = 'An account with this email already exists.';
          this.cdr.markForCheck();
          return;
        }

        this.auth.createUser({
          name: this.name.trim(),
          email: cleanEmail,
          password: this.password,
          role: 'student',
          year: this.year as CourseLevel
        }).subscribe({
          next: (created: User) => {
            this.auth.setUser(created);
            this.router.navigate(['/home']);
          },
          error: () => {
            this.typeMessage = 'error';
            this.message = 'Unable to create the account. Please start json-server.';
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
}
