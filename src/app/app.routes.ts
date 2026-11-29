import { Routes } from '@angular/router';
import { Announcements } from './pages/announcements/announcements';
import { Courses } from './pages/courses/courses';
import { Dashboard } from './pages/dashboard/dashboard';
import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { Rooms } from './pages/rooms/rooms';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: Home },
  { path: 'login', component: Login },
  { path: 'announcements', component: Announcements },
  { path: 'courses', component: Courses },
  { path: 'rooms', component: Rooms },
  { path: 'dashboard', component: Dashboard },
  { path: '**', redirectTo: 'home' }
];
