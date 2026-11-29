/** A campus announcement. */
export interface Announcement {
  id: number;
  title: string;
  content: string;
  category: AnnouncementCategory;
  author: string;
  date: string; // ISO date (YYYY-MM-DD)
}

/** Categories available for announcements. */
export type AnnouncementCategory = 'Exam' | 'Event' | 'Administrative';
