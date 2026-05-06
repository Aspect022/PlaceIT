import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Announcement, Application, Drive, User } from '../../shared/models/domain.models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private readonly http: HttpClient) {}

  me() {
    return this.http.get<{ user: User }>(`${this.apiUrl}/users/me`);
  }

  updateProfile(payload: Partial<User>) {
    return this.http.put<{ user: User }>(`${this.apiUrl}/users/me`, payload);
  }

  uploadResume(file: File) {
    const data = new FormData();
    data.append('resume', file);
    return this.http.post<{ resumeUrl: string }>(`${this.apiUrl}/users/me/resume`, data);
  }

  users(role?: string) {
    const query = role ? `?role=${role}` : '';
    return this.http.get<{ users: User[] }>(`${this.apiUrl}/users${query}`);
  }

  dashboard() {
    return this.http.get<{
      totals: Record<string, number>;
      departmentBreakdown: Array<{ _id: string; total: number; placed: number }>;
      driveSummary: Array<Record<string, unknown>>;
    }>(`${this.apiUrl}/admin/dashboard`);
  }

  drives() {
    return this.http.get<{ drives: Drive[] }>(`${this.apiUrl}/drives`);
  }

  createDrive(payload: Record<string, unknown>) {
    return this.http.post<{ drive: Drive }>(`${this.apiUrl}/drives`, payload);
  }

  apply(driveId: string) {
    return this.http.post<{ application: Application }>(`${this.apiUrl}/drives/${driveId}/apply`, {});
  }

  myApplications() {
    return this.http.get<{ applications: Application[] }>(`${this.apiUrl}/applications/mine`);
  }

  driveApplications(driveId: string) {
    return this.http.get<{ applications: Application[] }>(`${this.apiUrl}/drives/${driveId}/applications`);
  }

  updateApplicationStatus(applicationId: string, payload: { status: string; feedback?: string }) {
    return this.http.put<{ application: Application }>(`${this.apiUrl}/applications/${applicationId}/status`, payload);
  }

  announcements() {
    return this.http.get<{ announcements: Announcement[] }>(`${this.apiUrl}/announcements`);
  }

  createAnnouncement(payload: Pick<Announcement, 'title' | 'body' | 'attachmentUrl'>) {
    return this.http.post<{ announcement: Announcement }>(`${this.apiUrl}/announcements`, payload);
  }
}
