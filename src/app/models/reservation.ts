/** A booking of a room for a time slot. */
export interface Reservation {
  id: number;
  roomId: number;
  title: string;
  reservedBy: string;
  date: string; // ISO date (YYYY-MM-DD)
  startTime: string; // HH:mm
  endTime: string; // HH:mm
}
