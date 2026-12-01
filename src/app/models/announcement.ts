export interface Announcement {
  id: number;
  title: string;
  content: string;
  category: AnnouncementCategory;
  author: string;
  date: string;
}

export type AnnouncementCategory = 'Exam' | 'Event' | 'Administrative';
