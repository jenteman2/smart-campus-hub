import { NgClass } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { User } from '../../models/user';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  imports: [FormsModule, NgClass],
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  email = '';
  password = '';
  message = '';
  typeMessage = '';

  /** Sign in with the form credentials. */
  signIn(f: NgForm): void {
    if (f.invalid) {
      return;
    }

    this.message = '';
    this.auth.login(this.email, this.password).subscribe({
      next: (result: User[]) => {
        if (result.length === 1) {
          this.auth.setUser(result[0]);
          this.router.navigate(['/home']);
        } else {
          this.typeMessage = 'error';
          this.message = 'Incorrect email or password.';
          this.cdr.markForCheck();
        }
      },
      error: () => {
        this.typeMessage = 'error';
        this.message = 'Server unavailable. Please start json-server.';
        this.cdr.markForCheck();
      }
    });
  }
}
