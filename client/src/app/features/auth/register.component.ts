import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-page">
      <div class="card auth-card">
        <p class="eyebrow">Join PlaceIt</p>
        <h1>Create account</h1>

        <form class="form" [formGroup]="form" (ngSubmit)="submit()">
          <label class="field">
            <span>Name</span>
            <input formControlName="name" autocomplete="name">
          </label>
          <label class="field">
            <span>Email</span>
            <input type="email" formControlName="email" autocomplete="email">
          </label>
          <label class="field">
            <span>Password</span>
            <input type="password" formControlName="password" autocomplete="new-password">
          </label>
          <label class="field">
            <span>Role</span>
            <select formControlName="role">
              <option value="student">Student</option>
              <option value="hr">Company HR</option>
            </select>
          </label>

          @if (form.controls.role.value === 'student') {
            <div class="grid cols-2">
              <label class="field">
                <span>Department</span>
                <input formControlName="department">
              </label>
              <label class="field">
                <span>Graduation Year</span>
                <input type="number" formControlName="graduationYear">
              </label>
            </div>
          }

          @if (form.controls.role.value === 'hr') {
            <label class="field">
              <span>Company</span>
              <input formControlName="companyName">
            </label>
          }

          @if (error) {
            <p class="error">{{ error }}</p>
          }

          <button class="button" type="submit" [disabled]="form.invalid || loading">
            {{ loading ? 'Creating...' : 'Create account' }}
          </button>
        </form>

        <p style="margin-top: 18px;">Already registered? <a routerLink="/auth/login">Sign in</a></p>
      </div>
    </section>
  `,
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  loading = false;
  error = '';
  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    role: ['student', Validators.required],
    department: [''],
    graduationYear: [2026],
    companyName: [''],
  });

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router
  ) {}

  submit() {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';

    this.auth.register(this.form.getRawValue()).subscribe({
      next: ({ user }) => this.router.navigateByUrl(this.auth.homeFor(user.role)),
      error: (error) => {
        this.error = error.error?.message || 'Could not create account';
        this.loading = false;
      },
    });
  }
}
