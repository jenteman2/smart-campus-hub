import { NgClass } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Announcement, AnnouncementCategory } from '../../models/announcement';
import { AnnouncementApi } from '../../services/announcement-api';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-announcements',
  imports: [FormsModule, NgClass, RouterLink],
  styleUrl: './announcements.css',
  templateUrl: './announcements.html',
})
export class Announcements {
  private announcementApi = inject(AnnouncementApi);
  private auth = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  announcements: Announcement[] = [];
  message = '';
  typeMessage = '';

  search = '';
  categoryFilter = 'All';
  dateSort = 'desc';

  editing = false;
  editedId = 0;
  title = '';
  content = '';
  category: AnnouncementCategory = 'Exam';
  formAuthor = '';
  formDate = '';

  /** Load announcements and prepare the form. */
  constructor() {
    this.resetForm();
    this.loadAnnouncements();
  }

  /** Currently signed-in user. */
  get user() {
    return this.auth.user();
  }

  /** Teachers and administrators can manage announcements. */
  get canManage(): boolean {
    const role = this.user?.role;
    return role === 'teacher' || role === 'administrator';
  }

  /** Today's date for new announcements. */
  get today(): string {
    return new Date().toISOString().slice(0, 10);
  }

  /** Search, filter and sort announcements client-side. */
  get filteredAnnouncements(): Announcement[] {
    const query = this.search.trim().toLowerCase();
    const result = this.announcements.filter((announcement: Announcement) => {
      const matches =
        query === '' ||
        announcement.title.toLowerCase().includes(query) ||
        announcement.content.toLowerCase().includes(query);
      const categoryOk = this.categoryFilter === 'All' || announcement.category === this.categoryFilter;
      return matches && categoryOk;
    });

    return result.sort((a: Announcement, b: Announcement) =>
      this.dateSort === 'asc' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)
    );
  }

  /** Number of announcements currently displayed. */
  get announcementCount(): number {
    return this.filteredAnnouncements.length;
  }

  /** Load announcements from json-server. */
  loadAnnouncements(): void {
    this.announcementApi.getAnnouncements().subscribe({
      next: (data: Announcement[]) => {
        this.announcements = data;
        this.cdr.markForCheck();
      },
      error: () => {
        this.typeMessage = 'error';
        this.message = 'Unable to load announcements. Please start json-server.';
        this.cdr.markForCheck();
      }
    });
  }

  /** Add or update an announcement depending on the form mode. */
  saveAnnouncement(): void {
    if (this.editing) {
      const updated: Announcement = {
        id: this.editedId,
        title: this.title,
        content: this.content,
        category: this.category,
        author: this.formAuthor,
        date: this.formDate
      };

      this.announcementApi.updateAnnouncement(updated).subscribe({
        next: () => {
          this.typeMessage = 'success';
          this.message = 'Announcement updated successfully.';
          this.resetForm();
          this.loadAnnouncements();
          this.cdr.markForCheck();
        },
        error: () => {
          this.typeMessage = 'error';
          this.message = 'Unable to update the announcement.';
          this.cdr.markForCheck();
        }
      });
    } else {
      const created: Omit<Announcement, 'id'> = {
        title: this.title,
        content: this.content,
        category: this.category,
        author: this.formAuthor,
        date: this.formDate
      };

      this.announcementApi.addAnnouncement(created).subscribe({
        next: () => {
          this.typeMessage = 'success';
          this.message = 'Announcement added successfully.';
          this.resetForm();
          this.loadAnnouncements();
          this.cdr.markForCheck();
        },
        error: () => {
          this.typeMessage = 'error';
          this.message = 'Unable to add the announcement.';
          this.cdr.markForCheck();
        }
      });
    }
  }

  /** Fill the form with the announcement to edit. */
  startEdit(announcement: Announcement): void {
    this.editing = true;
    this.editedId = announcement.id;
    this.title = announcement.title;
    this.content = announcement.content;
    this.category = announcement.category;
    this.formAuthor = announcement.author;
    this.formDate = announcement.date;
    this.message = '';
  }

  /** Cancel the current edit. */
  cancelEdit(): void {
    this.resetForm();
  }

  /** Reset the form to its initial state. */
  resetForm(): void {
    this.editing = false;
    this.editedId = 0;
    this.title = '';
    this.content = '';
    this.category = 'Exam';
    this.formAuthor = this.user?.name ?? '';
    this.formDate = this.today;
  }

  /** Delete an announcement after confirmation. */
  deleteAnnouncement(announcement: Announcement): void {
    if (!confirm(`Are you sure you want to delete "${announcement.title}"?`)) {
      return;
    }

    this.announcementApi.deleteAnnouncement(announcement.id).subscribe({
      next: () => {
        this.typeMessage = 'success';
        this.message = 'Announcement deleted successfully.';
        this.loadAnnouncements();
        this.cdr.markForCheck();
      },
      error: () => {
        this.typeMessage = 'error';
        this.message = 'Unable to delete the announcement.';
        this.cdr.markForCheck();
      }
    });
  }

  /** Badge color class for a category. */
  categoryClass(category: string): string {
    if (category === 'Exam') {
      return 'badge-exam';
    }
    if (category === 'Event') {
      return 'badge-event';
    }
    return 'badge-administrative';
  }
}
