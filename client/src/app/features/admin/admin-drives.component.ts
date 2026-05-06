import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { Drive } from '../../shared/models/domain.models';
import { StatusLabelPipe } from '../../shared/pipes/status-label.pipe';

@Component({
  standalone: true,
  imports: [DatePipe, ReactiveFormsModule, StatusLabelPipe],
  template: `
    <section class="page">
      <div class="page-header">
        <div>
          <p class="eyebrow">Drive management</p>
          <h1>Create and monitor drives</h1>
        </div>
      </div>

      <form class="card form" [formGroup]="form" (ngSubmit)="create()">
        <div class="grid cols-2">
          <label class="field">
            <span>Company name</span>
            <input formControlName="companyName">
          </label>
          <label class="field">
            <span>Drive title</span>
            <input formControlName="title">
          </label>
          <label class="field">
            <span>CTC</span>
            <input formControlName="ctc">
          </label>
          <label class="field">
            <span>Job type</span>
            <select formControlName="jobType">
              <option value="FTE">FTE</option>
              <option value="Intern">Intern</option>
              <option value="Both">Both</option>
            </select>
          </label>
          <label class="field">
            <span>Minimum CGPA</span>
            <input type="number" step="0.01" formControlName="minCGPA">
          </label>
          <label class="field">
            <span>Branches, comma separated</span>
            <input formControlName="branches">
          </label>
          <label class="field">
            <span>Graduation year</span>
            <input type="number" formControlName="graduationYear">
          </label>
          <label class="field">
            <span>Deadline</span>
            <input type="date" formControlName="applicationDeadline">
          </label>
          <label class="field">
            <span>Status</span>
            <select formControlName="status">
              <option value="upcoming">Upcoming</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </label>
        </div>
        <label class="field">
          <span>Description / JD</span>
          <textarea formControlName="description"></textarea>
        </label>
        <button class="button" type="submit" [disabled]="form.invalid">Create drive</button>
      </form>

      <article class="card">
        <h2>All drives</h2>
        <table class="table">
          <thead>
            <tr>
              <th>Company</th>
              <th>Title</th>
              <th>Status</th>
              <th>Deadline</th>
            </tr>
          </thead>
          <tbody>
            @for (drive of drives(); track drive._id) {
              <tr>
                <td>{{ drive.companyId.name }}</td>
                <td>{{ drive.title }}</td>
                <td><span class="badge">{{ drive.status | statusLabel }}</span></td>
                <td>{{ drive.applicationDeadline | date:'mediumDate' }}</td>
              </tr>
            }
          </tbody>
        </table>
      </article>
    </section>
  `,
})
export class AdminDrivesComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  readonly drives = signal<Drive[]>([]);
  readonly form = this.fb.nonNullable.group({
    companyName: ['', Validators.required],
    title: ['', Validators.required],
    description: ['', [Validators.required, Validators.minLength(10)]],
    ctc: ['', Validators.required],
    jobType: ['FTE', Validators.required],
    minCGPA: [0],
    branches: [''],
    graduationYear: [2026],
    applicationDeadline: [''],
    status: ['open'],
  });

  constructor(private readonly api: ApiService) {}

  ngOnInit() {
    this.load();
  }

  create() {
    const value = this.form.getRawValue();
    this.api
      .createDrive({
        companyName: value.companyName,
        title: value.title,
        description: value.description,
        ctc: value.ctc,
        jobType: value.jobType,
        eligibility: {
          minCGPA: value.minCGPA,
          branches: value.branches.split(',').map((item) => item.trim()).filter(Boolean),
          graduationYear: value.graduationYear,
        },
        rounds: [{ name: 'R1' }, { name: 'R2' }, { name: 'HR' }],
        status: value.status,
        applicationDeadline: value.applicationDeadline,
      })
      .subscribe(() => {
        this.form.reset({ jobType: 'FTE', minCGPA: 0, graduationYear: 2026, status: 'open' });
        this.load();
      });
  }

  private load() {
    this.api.drives().subscribe(({ drives }) => this.drives.set(drives));
  }
}
