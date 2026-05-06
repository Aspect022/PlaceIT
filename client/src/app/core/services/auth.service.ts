import { HttpClient } from '@angular/common/http';
import { computed, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User, UserRole } from '../../shared/models/domain.models';

interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = environment.apiUrl;
  readonly currentUser = signal<User | null>(this.restoreUser());
  readonly isAuthenticated = computed(() => Boolean(this.currentUser()));

  constructor(private readonly http: HttpClient, private readonly router: Router) {}

  login(payload: { email: string; password: string }) {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/login`, payload).pipe(
      tap((response) => this.persistSession(response))
    );
  }

  register(payload: Record<string, unknown>) {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/register`, payload).pipe(
      tap((response) => this.persistSession(response))
    );
  }

  logout() {
    localStorage.removeItem('placeit_access_token');
    localStorage.removeItem('placeit_refresh_token');
    localStorage.removeItem('placeit_user');
    this.currentUser.set(null);
    this.router.navigateByUrl('/auth/login');
  }

  accessToken() {
    return localStorage.getItem('placeit_access_token');
  }

  homeFor(role: UserRole) {
    return role === 'officer' ? '/admin/dashboard' : role === 'hr' ? '/hr/dashboard' : '/student/dashboard';
  }

  private persistSession(response: AuthResponse) {
    localStorage.setItem('placeit_access_token', response.accessToken);
    localStorage.setItem('placeit_refresh_token', response.refreshToken);
    localStorage.setItem('placeit_user', JSON.stringify(response.user));
    this.currentUser.set(response.user);
  }

  private restoreUser(): User | null {
    const raw = localStorage.getItem('placeit_user');
    if (!raw) return null;

    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  }
}
