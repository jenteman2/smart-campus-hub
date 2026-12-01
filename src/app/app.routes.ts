import { Routes } from '@angular/router';
import { Announcements } from './pages/announcements/announcements';
import { Courses } from './pages/courses/courses';
import { Dashboard } from './pages/dashboard/dashboard';
import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Rooms } from './pages/rooms/rooms';
import { Users } from './pages/users/users';
import { adminGuard, authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: Home },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'announcements', component: Announcements },
  { path: 'courses', component: Courses, canActivate: [authGuard] },
  { path: 'rooms', component: Rooms, canActivate: [authGuard] },
  { path: 'dashboard', component: Dashboard, canActivate: [authGuard, adminGuard] },
  { path: 'users', component: Users, canActivate: [authGuard, adminGuard] },
  { path: '**', redirectTo: 'home' }
];
