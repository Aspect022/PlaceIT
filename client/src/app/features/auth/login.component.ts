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
        <p class="eyebrow">Smart campus placements</p>
        <h1>Welcome back</h1>
        <p>Sign in to manage drives, applications, and interview rounds.</p>

        <form class="form" [formGroup]="form" (ngSubmit)="submit()">
          <label class="field">
            <span>Email</span>
            <input type="email" formControlName="email" autocomplete="email">
          </label>

          <label class="field">
            <span>Password</span>
            <input type="password" formControlName="password" autocomplete="current-password">
          </label>

          @if (error) {
            <p class="error">{{ error }}</p>
          }

          <button class="button" type="submit" [disabled]="form.invalid || loading">
            {{ loading ? 'Signing in...' : 'Sign in' }}
          </button>
        </form>

        <p style="margin-top: 18px;">New here? <a routerLink="/auth/register">Create an account</a></p>
      </div>
    </section>
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  loading = false;
  error = '';
  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router
  ) {}

  submit() {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';

    this.auth.login(this.form.getRawValue()).subscribe({
      next: ({ user }) => this.router.navigateByUrl(this.auth.homeFor(user.role)),
      error: (error) => {
        this.error = error.error?.message || 'Could not sign in';
        this.loading = false;
      },
    });
  }
}
