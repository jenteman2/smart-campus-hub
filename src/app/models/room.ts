export interface Room {
  id: number;
  name: string;
  type: RoomType;
  capacity: number;
  section: Section;
}

export type RoomType = 'Classroom' | 'Laboratory' | 'Study room';

export type Section =
  | 'INF - Computer Science'
  | 'A - Mechanical Engineering'
  | 'C - Industrial Process Engineering';

export const SECTIONS: Section[] = [
  'INF - Computer Science',
  'A - Mechanical Engineering',
  'C - Industrial Process Engineering'
];
