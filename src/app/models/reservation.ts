export type ReservationStatus = 'pending' | 'approved' | 'rejected';

export interface Reservation {
  id: number;
  roomId: number;
  title: string;
  reservedBy: string;
  date: string;
  startTime: string;
  endTime: string;
  status: ReservationStatus;
  decisionNote?: string;
}
