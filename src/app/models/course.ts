export interface Course {
  id: number;
  title: string;
  teacher: string;
  level: CourseLevel;
  credits: number;
  description: string;
  day: WeekDay;
  startTime: string;
  endTime: string;
  room: string;
}

export type CourseLevel = 'Year 1' | 'Year 2' | 'Year 3';

export type WeekDay = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';

export const COURSE_LEVELS: CourseLevel[] = ['Year 1', 'Year 2', 'Year 3'];

export const WEEK_DAYS: WeekDay[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday'
];
