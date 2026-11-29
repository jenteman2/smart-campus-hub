/** A course offered on campus. */
export interface Course {
  id: number;
  title: string;
  teacher: string;
  level: CourseLevel;
  credits: number;
  description: string;
}

/** Academic level of a course. */
export type CourseLevel = 'Year 1' | 'Year 2' | 'Year 3';
