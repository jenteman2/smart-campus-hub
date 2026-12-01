import { NgClass } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Course } from '../../models/course';
import { Reservation, ReservationStatus } from '../../models/reservation';
import { Room, Section, SECTIONS } from '../../models/room';
import { AuthService } from '../../services/auth';
import { CourseApi } from '../../services/course-api';
import { ReservationApi } from '../../services/reservation-api';
import { RoomApi } from '../../services/room-api';

@Component({
  selector: 'app-rooms',
  imports: [ReactiveFormsModule, FormsModule, NgClass],
  styleUrl: './rooms.css',
  templateUrl: './rooms.html',
})
export class Rooms {
  private roomApi = inject(RoomApi);
  private reservationApi = inject(ReservationApi);
  private courseApi = inject(CourseApi);
  private auth = inject(AuthService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);

  rooms: Room[] = [];
  reservations: Reservation[] = [];
  allCourses: Course[] = [];
  message = '';
  typeMessage = '';

  sections: Section[] = SECTIONS;

  roomSearch = '';
  sectionFilter = 'All';
  typeFilter = 'All';
  statusFilter = 'all';

  form = this.fb.nonNullable.group({
    roomId: [0, [Validators.required, Validators.min(1)]],
    title: ['', [Validators.required]],
    date: ['', [Validators.required]],
    startTime: ['', [Validators.required]],
    endTime: ['', [Validators.required]]
  });

  constructor() {
    this.loadRooms();
    this.loadReservations();
    this.loadCourses();
  }

  get user() {
    return this.auth.user();
  }

  get isAdmin(): boolean {
    return this.auth.hasRole('administrator');
  }

  get isTeacher(): boolean {
    return this.auth.hasRole('teacher');
  }

  get canReserve(): boolean {
    return this.isTeacher || this.isAdmin;
  }

  get today(): string {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  get pendingCount(): number {
    return this.reservationApi.pendingCount();
  }

  get myCourses(): Course[] {
    const signedInName = this.user?.name.trim().toLowerCase() ?? '';
    return this.allCourses.filter(
      (course: Course) => course.teacher.trim().toLowerCase() === signedInName
    );
  }

  get myCourseTitles(): string[] {
    return this.myCourses.map((course: Course) => course.title);
  }

  get filteredRooms(): Room[] {
    const query = this.roomSearch.trim().toLowerCase();
    return this.rooms.filter((room: Room) => {
      const matches = query === '' || room.name.toLowerCase().includes(query);
      const sectionOk = this.sectionFilter === 'All' || room.section === this.sectionFilter;
      const typeOk = this.typeFilter === 'All' || room.type === this.typeFilter;
      return matches && sectionOk && typeOk;
    });
  }

  get visibleReservations(): Reservation[] {
    const signedInName = this.user?.name ?? '';

    return this.reservations.filter((reservation: Reservation) => {
      const allowedForRole =
        this.isAdmin ||
        reservation.status === 'approved' ||
        reservation.reservedBy === signedInName;

      const matchesStatus =
        this.statusFilter === 'all' ||
        (this.statusFilter === 'mine' && reservation.reservedBy === signedInName) ||
        reservation.status === this.statusFilter;

      return allowedForRole && matchesStatus;
    });
  }

  loadRooms(): void {
    this.roomApi.getRooms().subscribe({
      next: (data: Room[]) => {
        this.rooms = data;
        this.cdr.markForCheck();
      },
      error: () => {
        this.typeMessage = 'error';
        this.message = 'Unable to load rooms. Please start json-server.';
        this.cdr.markForCheck();
      }
    });
  }

  loadReservations(): void {
    this.reservationApi.getReservations().subscribe({
      next: (data: Reservation[]) => {
        this.reservations = data;
        this.cdr.markForCheck();
      },
      error: () => {
        this.typeMessage = 'error';
        this.message = 'Unable to load reservations. Please start json-server.';
        this.cdr.markForCheck();
      }
    });
  }

  loadCourses(): void {
    this.courseApi.getCourses().subscribe({
      next: (data: Course[]) => {
        this.allCourses = data;
        this.cdr.markForCheck();
      },
      error: () => {}
    });
  }

  weekDayForDate(date: string): string {
    return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long' });
  }

  roomName(id: number): string {
    return this.rooms.find((room: Room) => room.id === id)?.name ?? 'Unknown room';
  }

  roomImage(room: Room): string {
    if (room.type === 'Laboratory') {
      if (room.section === 'A - Mechanical Engineering') return '/images/lab-mechanics.svg';
      if (room.section === 'C - Industrial Process Engineering') return '/images/lab-process.svg';
      return '/images/lab.svg';
    }
    if (room.type === 'Study room') return '/images/study.svg';
    return '/images/classroom.svg';
  }

  sectionImage(section: Section): string {
    if (section === 'A - Mechanical Engineering') return '/images/section-mechanics.svg';
    if (section === 'C - Industrial Process Engineering') return '/images/section-process.svg';
    return '/images/section-inf.svg';
  }

  typeClass(type: string): string {
    if (type === 'Classroom') return 'badge-classroom';
    if (type === 'Laboratory') return 'badge-laboratory';
    return 'badge-study';
  }

  statusClass(status: ReservationStatus): string {
    if (status === 'approved') return 'badge-approved';
    if (status === 'pending') return 'badge-pending';
    return 'badge-rejected';
  }

  canDelete(reservation: Reservation): boolean {
    return this.isAdmin || (this.isTeacher && reservation.reservedBy === this.user?.name);
  }

  canDecide(reservation: Reservation): boolean {
    return this.isAdmin && reservation.status === 'pending';
  }

  private conflictMessage(
    roomId: number,
    date: string,
    startTime: string,
    endTime: string,
    ignoreId = 0
  ): string {
    const bookingConflict = this.reservations.find((reservation: Reservation) =>
      reservation.status !== 'rejected' &&
      reservation.id !== ignoreId &&
      reservation.roomId === roomId &&
      reservation.date === date &&
      startTime < reservation.endTime &&
      endTime > reservation.startTime
    );

    if (bookingConflict) {
      return 'This room is already booked during that time slot.';
    }

    const roomLabel = this.roomName(roomId).toLowerCase();
    const weekDay = this.weekDayForDate(date);
    const classConflict = this.allCourses.find((course: Course) =>
      course.room.toLowerCase() === roomLabel &&
      course.day === weekDay &&
      startTime < course.endTime &&
      endTime > course.startTime
    );

    return classConflict ? `This room is used by "${classConflict.title}" at that time.` : '';
  }

  reserve(): void {
    this.message = '';

    if (!this.canReserve) {
      this.typeMessage = 'error';
      this.message = 'Please sign in as a teacher or administrator to book a room.';
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.typeMessage = 'error';
      this.message = 'Please fill in all form fields.';
      return;
    }

    const values = this.form.getRawValue();
    const roomId = Number(values.roomId);

    if (values.endTime <= values.startTime) {
      this.typeMessage = 'error';
      this.message = 'End time must be after start time.';
      return;
    }

    if (values.date < this.today) {
      this.typeMessage = 'error';
      this.message = 'Reservation date cannot be in the past.';
      return;
    }

    const conflict = this.conflictMessage(roomId, values.date, values.startTime, values.endTime);

    if (conflict) {
      this.typeMessage = 'error';
      this.message = conflict;
      return;
    }

    const reservation: Omit<Reservation, 'id'> = {
      roomId: roomId,
      title: values.title,
      reservedBy: this.user?.name ?? '',
      date: values.date,
      startTime: values.startTime,
      endTime: values.endTime,
      status: this.isAdmin ? 'approved' : 'pending'
    };

    this.reservationApi.addReservation(reservation).subscribe({
      next: () => {
        this.typeMessage = 'success';
        this.message = this.isAdmin
          ? 'Reservation confirmed successfully.'
          : 'Request sent. An administrator must approve it before the room is confirmed.';
        this.resetForm();
        this.loadReservations();
        this.cdr.markForCheck();
      },
      error: () => {
        this.typeMessage = 'error';
        this.message = 'Unable to save the reservation.';
        this.cdr.markForCheck();
      }
    });
  }

  decideReservation(reservation: Reservation, status: 'approved' | 'rejected'): void {
    if (!this.canDecide(reservation)) {
      return;
    }

    if (status === 'approved') {
      const conflict = this.conflictMessage(
        reservation.roomId,
        reservation.date,
        reservation.startTime,
        reservation.endTime,
        reservation.id
      );
      if (conflict) {
        this.typeMessage = 'error';
        this.message = `Cannot approve: ${conflict}`;
        return;
      }
    }

    let decisionNote = '';
    if (status === 'rejected') {
      const answer = prompt('Why is this request being rejected? (optional)');
      if (answer === null) {
        return;
      }
      decisionNote = answer.trim();
    }

    const updated: Reservation = {
      ...reservation,
      status,
      decisionNote: status === 'rejected' ? decisionNote : undefined
    };

    this.reservationApi.updateReservation(updated).subscribe({
      next: () => {
        this.typeMessage = 'success';
        this.message = status === 'approved'
          ? `Approved: "${reservation.title}".`
          : `Rejected: "${reservation.title}".`;
        this.loadReservations();
        this.cdr.markForCheck();
      },
      error: () => {
        this.typeMessage = 'error';
        this.message = 'Unable to update the reservation.';
        this.cdr.markForCheck();
      }
    });
  }

  resetForm(): void {
    this.form.reset({ roomId: 0, title: '', date: '', startTime: '', endTime: '' });
  }

  deleteReservation(reservation: Reservation): void {
    if (!this.canDelete(reservation)) {
      return;
    }
    if (!confirm(`Are you sure you want to delete "${reservation.title}"?`)) {
      return;
    }

    this.reservationApi.deleteReservation(reservation.id).subscribe({
      next: () => {
        this.typeMessage = 'success';
        this.message = 'Reservation deleted successfully.';
        this.loadReservations();
        this.cdr.markForCheck();
      },
      error: () => {
        this.typeMessage = 'error';
        this.message = 'Unable to delete the reservation.';
        this.cdr.markForCheck();
      }
    });
  }
}
