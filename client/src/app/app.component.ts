import { Component } from '@angular/core';
import { NgIf } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NgIf, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-shell">
      <aside class="sidebar" *ngIf="auth.currentUser() as user">
        <a class="brand" [routerLink]="auth.homeFor(user.role)">
          <span class="brand-mark">P</span>
          <span>PlaceIt</span>
        </a>

        <nav>
          @if (user.role === 'student') {
            <a routerLink="/student/dashboard" routerLinkActive="active">Dashboard</a>
            <a routerLink="/student/profile" routerLinkActive="active">Profile</a>
            <a routerLink="/student/drives" routerLinkActive="active">Drives</a>
            <a routerLink="/student/applications" routerLinkActive="active">Applications</a>
            <a routerLink="/student/announcements" routerLinkActive="active">Announcements</a>
          }

          @if (user.role === 'officer') {
            <a routerLink="/admin/dashboard" routerLinkActive="active">Dashboard</a>
            <a routerLink="/admin/drives" routerLinkActive="active">Drives</a>
            <a routerLink="/admin/students" routerLinkActive="active">Students</a>
            <a routerLink="/admin/announcements" routerLinkActive="active">Announcements</a>
          }

          @if (user.role === 'hr') {
            <a routerLink="/hr/dashboard" routerLinkActive="active">Dashboard</a>
            <a routerLink="/hr/drives" routerLinkActive="active">My Drives</a>
          }
        </nav>

        <button class="ghost full" type="button" (click)="auth.logout()">Sign out</button>
      </aside>

      <main class="content">
        <router-outlet />
      </main>
    </div>
  `,
})
export class AppComponent {
  constructor(readonly auth: AuthService) {}
}
