import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { map, Observable, tap } from 'rxjs';
import { Reservation, ReservationStatus } from '../models/reservation';

@Injectable({ providedIn: 'root' })
export class ReservationApi {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/reservations';

  pendingCount = signal(0);

  private normalize = (reservation: Reservation): Reservation => ({
    ...reservation,
    status: (reservation.status ?? 'approved') as ReservationStatus
  });

  getReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.apiUrl).pipe(
      map((data: Reservation[]) => data.map(this.normalize)),
      tap((data: Reservation[]) => this.pendingCount.set(this.countPending(data)))
    );
  }

  addReservation(reservation: Omit<Reservation, 'id'>): Observable<Reservation> {
    return this.http.post<Reservation>(this.apiUrl, reservation).pipe(
      map(this.normalize),
      tap((created: Reservation) => {
        if (created.status === 'pending') {
          this.pendingCount.update((count: number) => count + 1);
        }
      })
    );
  }

  updateReservation(reservation: Reservation): Observable<Reservation> {
    return this.http.put<Reservation>(`${this.apiUrl}/${reservation.id}`, reservation).pipe(
      map(this.normalize),
      tap(() => this.refreshPendingCount())
    );
  }

  deleteReservation(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.refreshPendingCount())
    );
  }

  private refreshPendingCount(): void {
    this.getReservations().subscribe({ error: () => {} });
  }

  private countPending(reservations: Reservation[]): number {
    return reservations.filter((reservation: Reservation) => reservation.status === 'pending').length;
  }
}
