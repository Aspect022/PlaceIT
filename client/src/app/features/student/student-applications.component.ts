import { Component, OnInit, signal } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { Application, ApplicationStatus } from '../../shared/models/domain.models';
import { StatusLabelPipe } from '../../shared/pipes/status-label.pipe';

const STATUSES: ApplicationStatus[] = ['applied', 'shortlisted', 'r1', 'r2', 'r3', 'offer', 'rejected'];

@Component({
  standalone: true,
  imports: [StatusLabelPipe],
  template: `
    <section class="page">
      <div>
        <p class="eyebrow">Applications</p>
        <h1>Round tracker</h1>
      </div>

      <div class="kanban">
        @for (status of statuses; track status) {
          <section class="card">
            <h3>{{ status | statusLabel }}</h3>
            @for (application of byStatus(status); track application._id) {
              <article class="card" style="box-shadow: none;">
                <strong>{{ application.driveId.title }}</strong>
                <p>{{ application.driveId.companyId.name }}</p>
                @if (application.roundFeedback.length) {
                  <p>{{ application.roundFeedback[application.roundFeedback.length - 1].note }}</p>
                }
              </article>
            } @empty {
              <p>No items.</p>
            }
          </section>
        }
      </div>
    </section>
  `,
})
export class StudentApplicationsComponent implements OnInit {
  readonly statuses = STATUSES;
  readonly applications = signal<Application[]>([]);

  constructor(private readonly api: ApiService) {}

  ngOnInit() {
    this.api.myApplications().subscribe(({ applications }) => this.applications.set(applications));
  }

  byStatus(status: ApplicationStatus) {
    return this.applications().filter((application) => application.status === status);
  }
}
