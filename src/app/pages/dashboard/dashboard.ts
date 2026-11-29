import { NgClass, NgStyle } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { Announcement } from '../../models/announcement';
import { Course } from '../../models/course';
import { Reservation } from '../../models/reservation';
import { Room } from '../../models/room';
import { AnnouncementApi } from '../../services/announcement-api';
import { AuthService } from '../../services/auth';
import { CourseApi } from '../../services/course-api';
import { ReservationApi } from '../../services/reservation-api';
import { RoomApi } from '../../services/room-api';

@Component({
  selector: 'app-dashboard',
  imports: [NgClass, NgStyle],
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private announcementApi = inject(AnnouncementApi);
  private courseApi = inject(CourseApi);
  private roomApi = inject(RoomApi);
  private reservationApi = inject(ReservationApi);
  private auth = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  announcements: Announcement[] = [];
  courses: Course[] = [];
  rooms: Room[] = [];
  reservations: Reservation[] = [];
  message = '';
  typeMessage = '';
  levels = ['Year 1', 'Year 2', 'Year 3'];

  /** Load all data needed by the dashboard. */
  constructor() {
    if (this.isAdmin) {
      this.loadData();
    }
  }

  /** Dashboard is reserved for administrators. */
  get isAdmin(): boolean {
    return this.auth.hasRole('administrator');
  }

  // ---- Simple statistics ----
  get totalAnnouncements(): number { return this.announcements.length; }
  get totalCourses(): number { return this.courses.length; }
  get totalRooms(): number { return this.rooms.length; }
  get totalReservations(): number { return this.reservations.length; }

  /** Highest number of reservations for a single room. */
  get maxReservationsPerRoom(): number {
    let maximum = 1;
    for (const room of this.rooms) {
      maximum = Math.max(maximum, this.countReservations(room.id));
    }
    return maximum;
  }

  /** Highest number of courses for a single level. */
  get maxCoursesPerLevel(): number {
    let maximum = 1;
    for (const level of this.levels) {
      maximum = Math.max(maximum, this.countLevel(level));
    }
    return maximum;
  }

  /** Load announcements, courses, rooms and reservations. */
  loadData(): void {
    this.announcementApi.getAnnouncements().subscribe({
      next: (data: Announcement[]) => { this.announcements = data; this.cdr.markForCheck(); },
      error: () => { this.showError(); }
    });

    this.courseApi.getCourses().subscribe({
      next: (data: Course[]) => { this.courses = data; this.cdr.markForCheck(); },
      error: () => { this.showError(); }
    });

    this.roomApi.getRooms().subscribe({
      next: (data: Room[]) => { this.rooms = data; this.cdr.markForCheck(); },
      error: () => { this.showError(); }
    });

    this.reservationApi.getReservations().subscribe({
      next: (data: Reservation[]) => { this.reservations = data; this.cdr.markForCheck(); },
      error: () => { this.showError(); }
    });
  }

  /** Show an error message if json-server is stopped. */
  showError(): void {
    this.typeMessage = 'error';
    this.message = 'Unable to load statistics. Please start json-server.';
    this.cdr.markForCheck();
  }

  /** Count reservations for a room. */
  countReservations(roomId: number): number {
    return this.reservations.filter((reservation: Reservation) => reservation.roomId === roomId).length;
  }

  /** Bar width (percentage) for a room. */
  roomPercentage(roomId: number): number {
    return (this.countReservations(roomId) / this.maxReservationsPerRoom) * 100;
  }

  /** Count courses for a level. */
  countLevel(level: string): number {
    return this.courses.filter((course: Course) => course.level === level).length;
  }

  /** Bar width (percentage) for a level. */
  levelPercentage(level: string): number {
    return (this.countLevel(level) / this.maxCoursesPerLevel) * 100;
  }

  /** Bar color based on usage. */
  barClass(value: number): string {
    if (value >= 4) return 'bar-high';
    if (value >= 2) return 'bar-medium';
    return 'bar-low';
  }
}
