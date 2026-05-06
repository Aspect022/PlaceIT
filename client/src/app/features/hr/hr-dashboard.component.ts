import { Component, OnInit, signal } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { Drive } from '../../shared/models/domain.models';

@Component({
  standalone: true,
  template: `
    <section class="page">
      <div>
        <p class="eyebrow">Company portal</p>
        <h1>{{ auth.currentUser()?.name }}</h1>
        @if (!auth.currentUser()?.isApproved) {
          <p class="error">Your HR account is pending placement officer approval.</p>
        } @else {
          <p>Manage your hiring drives and candidate movement.</p>
        }
      </div>

      <div class="grid cols-3">
        <article class="card metric">
          <span>My drives</span>
          <strong>{{ drives().length }}</strong>
        </article>
        <article class="card metric">
          <span>Open drives</span>
          <strong>{{ openDrives() }}</strong>
        </article>
      </div>
    </section>
  `,
})
export class HrDashboardComponent implements OnInit {
  readonly drives = signal<Drive[]>([]);

  constructor(readonly auth: AuthService, private readonly api: ApiService) {}

  ngOnInit() {
    this.api.drives().subscribe(({ drives }) => this.drives.set(drives));
  }

  openDrives() {
    return this.drives().filter((drive) => drive.status === 'open').length;
  }
}
