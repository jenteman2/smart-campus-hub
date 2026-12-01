import { CourseLevel } from './course';

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  year?: CourseLevel;
}

export type UserRole = 'student' | 'teacher' | 'administrator';
