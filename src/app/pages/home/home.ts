import { NgClass } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Announcement } from '../../models/announcement';
import { User } from '../../models/user';
import { AnnouncementApi } from '../../services/announcement-api';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-home',
  imports: [RouterLink, NgClass],
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  private announcementApi = inject(AnnouncementApi);
  private auth = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  announcements: Announcement[] = [];
  message = '';
  typeMessage = '';

  /** Load announcements for the home page. */
  constructor() {
    this.loadAnnouncements();
  }

  /** Currently signed-in user. */
  get user(): User | null {
    return this.auth.user();
  }

  /** Role of the signed-in user. */
  get role(): string {
    return this.user?.role ?? '';
  }

  /** Newest announcements first, keep the 3 most recent. */
  get latestAnnouncements(): Announcement[] {
    return [...this.announcements]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 3);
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

  /** Badge color class for an announcement category. */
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
