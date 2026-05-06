import { Component, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { Drive } from '../../shared/models/domain.models';
import { StatusLabelPipe } from '../../shared/pipes/status-label.pipe';

@Component({
  standalone: true,
  imports: [DatePipe, StatusLabelPipe],
  template: `
    <section class="page">
      <div>
        <p class="eyebrow">Eligible drives</p>
        <h1>Open opportunities</h1>
        <p>Only drives matching your profile appear here.</p>
      </div>

      <div class="grid cols-2">
        @for (drive of drives(); track drive._id) {
          <article class="card">
            <p class="eyebrow">{{ drive.companyId.name }}</p>
            <h2>{{ drive.title }}</h2>
            <p>{{ drive.description }}</p>
            <p><strong>{{ drive.ctc }}</strong> · {{ drive.jobType }} · Deadline {{ drive.applicationDeadline | date:'mediumDate' }}</p>
            <p>
              <span class="badge">{{ drive.status | statusLabel }}</span>
              <span class="badge">Min CGPA {{ drive.eligibility.minCGPA }}</span>
            </p>
            <button class="button" type="button" [disabled]="drive.hasApplied" (click)="apply(drive)">
              {{ drive.hasApplied ? 'Applied' : 'Apply' }}
            </button>
          </article>
        } @empty {
          <article class="card">No eligible open drives right now.</article>
        }
      </div>
    </section>
  `,
})
export class StudentDrivesComponent implements OnInit {
  readonly drives = signal<Drive[]>([]);

  constructor(private readonly api: ApiService) {}

  ngOnInit() {
    this.load();
  }

  apply(drive: Drive) {
    this.api.apply(drive._id).subscribe(() => this.load());
  }

  private load() {
    this.api.drives().subscribe(({ drives }) => this.drives.set(drives));
  }
}
