/** A bookable classroom, laboratory or study room. */
export interface Room {
  id: number;
  name: string;
  type: RoomType;
  capacity: number;
  /** Academic section the room belongs to. */
  section: Section;
}

/** Kind of room. */
export type RoomType = 'Classroom' | 'Laboratory' | 'Study room';

/**
 * Academic sections on campus.
 * - INF – Computer Science
 * - A – Mechanical Engineering
 * - C – Industrial Process Engineering
 */
export type Section =
  | 'INF - Computer Science'
  | 'A - Mechanical Engineering'
  | 'C - Industrial Process Engineering';

/** All known sections, in display order. */
export const SECTIONS: Section[] = [
  'INF - Computer Science',
  'A - Mechanical Engineering',
  'C - Industrial Process Engineering'
];
