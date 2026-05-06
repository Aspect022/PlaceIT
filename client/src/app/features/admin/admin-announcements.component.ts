import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { Announcement } from '../../shared/models/domain.models';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="page">
      <div>
        <p class="eyebrow">Announcements</p>
        <h1>Broadcast updates</h1>
      </div>

      <form class="card form" [formGroup]="form" (ngSubmit)="create()">
        <label class="field">
          <span>Title</span>
          <input formControlName="title">
        </label>
        <label class="field">
          <span>Body</span>
          <textarea formControlName="body"></textarea>
        </label>
        <label class="field">
          <span>Attachment URL</span>
          <input formControlName="attachmentUrl">
        </label>
        <button class="button" type="submit" [disabled]="form.invalid">Publish</button>
      </form>

      @for (announcement of announcements(); track announcement._id) {
        <article class="card">
          <h2>{{ announcement.title }}</h2>
          <p>{{ announcement.body }}</p>
        </article>
      }
    </section>
  `,
})
export class AdminAnnouncementsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  readonly announcements = signal<Announcement[]>([]);
  readonly form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    body: ['', [Validators.required, Validators.minLength(5)]],
    attachmentUrl: [''],
  });

  constructor(private readonly api: ApiService) {}

  ngOnInit() {
    this.load();
  }

  create() {
    this.api.createAnnouncement(this.form.getRawValue()).subscribe(() => {
      this.form.reset();
      this.load();
    });
  }

  private load() {
    this.api.announcements().subscribe(({ announcements }) => this.announcements.set(announcements));
  }
}
