import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { Application, Drive } from '../../shared/models/domain.models';
import { StatusLabelPipe } from '../../shared/pipes/status-label.pipe';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, StatusLabelPipe],
  template: `
    <section class="page">
      <div>
        <p class="eyebrow">Company drives</p>
        <h1>Post JDs and shortlist candidates</h1>
      </div>

      <form class="card form" [formGroup]="form" (ngSubmit)="create()">
        <div class="grid cols-2">
          <label class="field">
            <span>Title</span>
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
            <span>Graduation year</span>
            <input type="number" formControlName="graduationYear">
          </label>
          <label class="field">
            <span>Minimum CGPA</span>
            <input type="number" step="0.01" formControlName="minCGPA">
          </label>
          <label class="field">
            <span>Deadline</span>
            <input type="date" formControlName="applicationDeadline">
          </label>
        </div>
        <label class="field">
          <span>Description / JD</span>
          <textarea formControlName="description"></textarea>
        </label>
        <button class="button" type="submit" [disabled]="form.invalid">Create drive</button>
      </form>

      <div class="grid cols-2">
        @for (drive of drives(); track drive._id) {
          <article class="card">
            <h2>{{ drive.title }}</h2>
            <p>{{ drive.description }}</p>
            <p><span class="badge">{{ drive.status | statusLabel }}</span></p>
            <button class="button secondary" type="button" (click)="loadCandidates(drive)">View candidates</button>
          </article>
        }
      </div>

      @if (selectedDrive()) {
        <article class="card">
          <h2>Candidates for {{ selectedDrive()?.title }}</h2>
          <table class="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>CGPA</th>
                <th>Status</th>
                <th>Move</th>
              </tr>
            </thead>
            <tbody>
              @for (application of candidates(); track application._id) {
                <tr>
                  <td>{{ application.studentId.name }}</td>
                  <td>{{ application.studentId.cgpa || '-' }}</td>
                  <td><span class="badge">{{ application.status | statusLabel }}</span></td>
                  <td>
                    <select #status>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="r1">R1</option>
                      <option value="r2">R2</option>
                      <option value="r3">R3</option>
                      <option value="offer">Offer</option>
                      <option value="rejected">Rejected</option>
                    </select>
                    <button class="button secondary" type="button" (click)="move(application, status.value)">Update</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </article>
      }
    </section>
  `,
})
export class HrDrivesComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  readonly drives = signal<Drive[]>([]);
  readonly selectedDrive = signal<Drive | null>(null);
  readonly candidates = signal<Application[]>([]);
  readonly form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    description: ['', [Validators.required, Validators.minLength(10)]],
    ctc: ['', Validators.required],
    jobType: ['FTE', Validators.required],
    graduationYear: [2026],
    minCGPA: [0],
    applicationDeadline: [''],
  });

  constructor(private readonly api: ApiService) {}

  ngOnInit() {
    this.load();
  }

  create() {
    const value = this.form.getRawValue();
    this.api
      .createDrive({
        title: value.title,
        description: value.description,
        ctc: value.ctc,
        jobType: value.jobType,
        eligibility: {
          minCGPA: value.minCGPA,
          branches: [],
          graduationYear: value.graduationYear,
        },
        rounds: [{ name: 'R1' }, { name: 'R2' }, { name: 'HR' }],
        status: 'open',
        applicationDeadline: value.applicationDeadline,
      })
      .subscribe(() => {
        this.form.reset({ jobType: 'FTE', graduationYear: 2026, minCGPA: 0 });
        this.load();
      });
  }

  loadCandidates(drive: Drive) {
    this.selectedDrive.set(drive);
    this.api.driveApplications(drive._id).subscribe(({ applications }) => this.candidates.set(applications));
  }

  move(application: Application, status: string) {
    this.api.updateApplicationStatus(application._id, { status }).subscribe(() => {
      const drive = this.selectedDrive();
      if (drive) this.loadCandidates(drive);
    });
  }

  private load() {
    this.api.drives().subscribe(({ drives }) => this.drives.set(drives));
  }
}
