import { Component, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { Announcement } from '../../shared/models/domain.models';

@Component({
  standalone: true,
  imports: [DatePipe],
  template: `
    <section class="page">
      <div>
        <p class="eyebrow">Announcements</p>
        <h1>Placement cell updates</h1>
      </div>

      @for (announcement of announcements(); track announcement._id) {
        <article class="card">
          <h2>{{ announcement.title }}</h2>
          <p>{{ announcement.body }}</p>
          <small>{{ announcement.createdAt | date:'medium' }}</small>
        </article>
      } @empty {
        <article class="card">No announcements yet.</article>
      }
    </section>
  `,
})
export class StudentAnnouncementsComponent implements OnInit {
  readonly announcements = signal<Announcement[]>([]);

  constructor(private readonly api: ApiService) {}

  ngOnInit() {
    this.api.announcements().subscribe(({ announcements }) => this.announcements.set(announcements));
  }
}
