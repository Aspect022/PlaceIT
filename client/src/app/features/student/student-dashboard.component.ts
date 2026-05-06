import { Component, OnInit, signal } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { Announcement, Application, Drive } from '../../shared/models/domain.models';
import { StatusLabelPipe } from '../../shared/pipes/status-label.pipe';

@Component({
  standalone: true,
  imports: [StatusLabelPipe],
  template: `
    <section class="page">
      <div class="page-header">
        <div>
          <p class="eyebrow">Student dashboard</p>
          <h1>Hello, {{ auth.currentUser()?.name }}</h1>
          <p>Track open opportunities and your active interview pipeline.</p>
        </div>
      </div>

      <div class="grid cols-3">
        <article class="card metric">
          <span>Eligible drives</span>
          <strong>{{ drives().length }}</strong>
        </article>
        <article class="card metric">
          <span>Applications</span>
          <strong>{{ applications().length }}</strong>
        </article>
        <article class="card metric">
          <span>Announcements</span>
          <strong>{{ announcements().length }}</strong>
        </article>
      </div>

      <div class="grid cols-2">
        <article class="card">
          <h2>Recent applications</h2>
          @for (application of applications().slice(0, 5); track application._id) {
            <p><strong>{{ application.driveId.title }}</strong> <span class="badge">{{ application.status | statusLabel }}</span></p>
          } @empty {
            <p>No applications yet.</p>
          }
        </article>

        <article class="card">
          <h2>Latest announcements</h2>
          @for (announcement of announcements().slice(0, 4); track announcement._id) {
            <p><strong>{{ announcement.title }}</strong><br>{{ announcement.body }}</p>
          } @empty {
            <p>No announcements posted.</p>
          }
        </article>
      </div>
    </section>
  `,
})
export class StudentDashboardComponent implements OnInit {
  readonly drives = signal<Drive[]>([]);
  readonly applications = signal<Application[]>([]);
  readonly announcements = signal<Announcement[]>([]);

  constructor(readonly auth: AuthService, private readonly api: ApiService) {}

  ngOnInit() {
    this.api.drives().subscribe(({ drives }) => this.drives.set(drives));
    this.api.myApplications().subscribe(({ applications }) => this.applications.set(applications));
    this.api.announcements().subscribe(({ announcements }) => this.announcements.set(announcements));
  }
}
