import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="page">
      <div>
        <p class="eyebrow">Profile</p>
        <h1>Placement profile</h1>
        <p>Keep this current so drive eligibility stays accurate.</p>
      </div>

      <article class="card metric">
        <span>Profile completion</span>
        <strong>{{ completion() }}%</strong>
      </article>

      <form class="card form" [formGroup]="form" (ngSubmit)="save()">
        <div class="grid cols-2">
          <label class="field">
            <span>Name</span>
            <input formControlName="name">
          </label>
          <label class="field">
            <span>College ID</span>
            <input formControlName="collegeId">
          </label>
          <label class="field">
            <span>Department</span>
            <input formControlName="department">
          </label>
          <label class="field">
            <span>Branch</span>
            <input formControlName="branch">
          </label>
          <label class="field">
            <span>Graduation Year</span>
            <input type="number" formControlName="graduationYear">
          </label>
          <label class="field">
            <span>CGPA</span>
            <input type="number" step="0.01" formControlName="cgpa">
          </label>
          <label class="field">
            <span>Phone</span>
            <input formControlName="phone">
          </label>
          <label class="field">
            <span>Skills, comma separated</span>
            <input formControlName="skillsText">
          </label>
        </div>

        <button class="button" type="submit" [disabled]="form.invalid">Save profile</button>
      </form>

      <article class="card">
        <h2>Resume</h2>
        <input type="file" accept="application/pdf" (change)="upload($event)">
        @if (resumeUrl()) {
          <p>Current resume: <a [href]="resumeUrl()" target="_blank">View PDF</a></p>
        }
      </article>
    </section>
  `,
})
export class StudentProfileComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  readonly resumeUrl = signal('');
  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    collegeId: [''],
    department: [''],
    branch: [''],
    graduationYear: [2026],
    cgpa: [0, [Validators.min(0), Validators.max(10)]],
    phone: [''],
    skillsText: [''],
  });
  readonly completion = computed(() => {
    const value = this.form.getRawValue();
    const groups = [
      Boolean(value.name && value.collegeId),
      Boolean(value.department && value.branch && value.graduationYear && value.cgpa),
      Boolean(value.skillsText),
      Boolean(this.resumeUrl()),
    ];
    return groups.filter(Boolean).length * 25;
  });

  constructor(
    private readonly api: ApiService,
    private readonly auth: AuthService
  ) {}

  ngOnInit() {
    this.api.me().subscribe(({ user }) => {
      this.auth.currentUser.set(user);
      this.resumeUrl.set(user.resumeUrl || '');
      this.form.patchValue({
        name: user.name,
        collegeId: user.collegeId || '',
        department: user.department || '',
        branch: user.branch || '',
        graduationYear: user.graduationYear || 2026,
        cgpa: user.cgpa || 0,
        phone: user.phone || '',
        skillsText: user.skills?.join(', ') || '',
      });
    });
  }

  save() {
    const value = this.form.getRawValue();
    this.api
      .updateProfile({
        ...value,
        skills: value.skillsText.split(',').map((skill) => skill.trim()).filter(Boolean),
      })
      .subscribe(({ user }) => this.auth.currentUser.set(user));
  }

  upload(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.api.uploadResume(file).subscribe(({ resumeUrl }) => this.resumeUrl.set(`${environment.filesUrl}${resumeUrl}`));
  }
}
