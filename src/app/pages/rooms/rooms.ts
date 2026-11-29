import { NgClass } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Reservation } from '../../models/reservation';
import { Room, Section, SECTIONS } from '../../models/room';
import { AuthService } from '../../services/auth';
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
  private auth = inject(AuthService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);

  rooms: Room[] = [];
  reservations: Reservation[] = [];
  message = '';
  typeMessage = '';

  /** Available academic sections. */
  sections: Section[] = SECTIONS;

  roomSearch = '';
  sectionFilter = 'All';
  typeFilter = 'All';

  /** Reactive reservation form. */
  form = this.fb.nonNullable.group({
    roomId: [0, [Validators.required, Validators.min(1)]],
    title: ['', [Validators.required]],
    date: ['', [Validators.required]],
    startTime: ['', [Validators.required]],
    endTime: ['', [Validators.required]]
  });

  /** Load rooms and reservations on startup. */
  constructor() {
    this.loadRooms();
    this.loadReservations();
  }

  /** Currently signed-in user. */
  get user() {
    return this.auth.user();
  }

  /** Teachers and administrators can reserve rooms. */
  get canReserve(): boolean {
    const role = this.user?.role;
    return role === 'teacher' || role === 'administrator';
  }

  /** Today's date (no past reservations). */
  get today(): string {
    return new Date().toISOString().slice(0, 10);
  }

  /** Rooms filtered by search, section and type. */
  get filteredRooms(): Room[] {
    const query = this.roomSearch.trim().toLowerCase();
    return this.rooms.filter((room: Room) => {
      const matches = query === '' || room.name.toLowerCase().includes(query);
      const sectionOk = this.sectionFilter === 'All' || room.section === this.sectionFilter;
      const typeOk = this.typeFilter === 'All' || room.type === this.typeFilter;
      return matches && sectionOk && typeOk;
    });
  }

  /** Load rooms from json-server. */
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

  /** Load reservations from json-server. */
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

  /** Find a room name from its id. */
  roomName(id: number): string {
    return this.rooms.find((room: Room) => room.id === id)?.name ?? 'Unknown room';
  }

  /** Image for a room based on type and section. */
  roomImage(room: Room): string {
    if (room.type === 'Laboratory') {
      if (room.section === 'A - Mechanical Engineering') return '/images/lab-mechanics.svg';
      if (room.section === 'C - Industrial Process Engineering') return '/images/lab-process.svg';
      return '/images/lab.svg';
    }
    if (room.type === 'Study room') return '/images/study.svg';
    return '/images/classroom.svg';
  }

  /** Banner image for a section. */
  sectionImage(section: Section): string {
    if (section === 'A - Mechanical Engineering') return '/images/section-mechanics.svg';
    if (section === 'C - Industrial Process Engineering') return '/images/section-process.svg';
    return '/images/section-inf.svg';
  }

  /** Badge class for a room type. */
  typeClass(type: string): string {
    if (type === 'Classroom') return 'badge-classroom';
    if (type === 'Laboratory') return 'badge-laboratory';
    return 'badge-study';
  }

  /** Administrator or the creator of the reservation can delete it. */
  canDelete(reservation: Reservation): boolean {
    return this.auth.hasRole('administrator') || reservation.reservedBy === this.user?.name;
  }

  /** Validate time slot and conflicts, then create the reservation. */
  reserve(): void {
    this.message = '';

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

    const conflict = this.reservations.find((reservation: Reservation) =>
      reservation.roomId === roomId &&
      reservation.date === values.date &&
      values.startTime < reservation.endTime &&
      values.endTime > reservation.startTime
    );

    if (conflict) {
      this.typeMessage = 'error';
      this.message = 'This room is already booked during that time slot.';
      return;
    }

    const reservation: Omit<Reservation, 'id'> = {
      roomId: roomId,
      title: values.title,
      reservedBy: this.user?.name ?? '',
      date: values.date,
      startTime: values.startTime,
      endTime: values.endTime
    };

    this.reservationApi.addReservation(reservation).subscribe({
      next: () => {
        this.typeMessage = 'success';
        this.message = 'Reservation saved successfully.';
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

  /** Reset the reservation form. */
  resetForm(): void {
    this.form.reset({ roomId: 0, title: '', date: '', startTime: '', endTime: '' });
  }

  /** Delete a reservation after confirmation. */
  deleteReservation(reservation: Reservation): void {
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
