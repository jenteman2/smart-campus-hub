/** A user of the campus hub. */
export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

/** Roles available in the app. */
export type UserRole = 'student' | 'teacher' | 'administrator';
