import { Routes } from '@angular/router';
import { roleGuard } from './core/guards/auth.guard';
import { LoginComponent } from './features/auth/login.component';
import { RegisterComponent } from './features/auth/register.component';
import { AdminAnnouncementsComponent } from './features/admin/admin-announcements.component';
import { AdminDashboardComponent } from './features/admin/admin-dashboard.component';
import { AdminDrivesComponent } from './features/admin/admin-drives.component';
import { AdminStudentsComponent } from './features/admin/admin-students.component';
import { HrDashboardComponent } from './features/hr/hr-dashboard.component';
import { HrDrivesComponent } from './features/hr/hr-drives.component';
import { StudentAnnouncementsComponent } from './features/student/student-announcements.component';
import { StudentApplicationsComponent } from './features/student/student-applications.component';
import { StudentDashboardComponent } from './features/student/student-dashboard.component';
import { StudentDrivesComponent } from './features/student/student-drives.component';
import { StudentProfileComponent } from './features/student/student-profile.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'auth/login' },
  { path: 'auth/login', component: LoginComponent },
  { path: 'auth/register', component: RegisterComponent },
  {
    path: 'student',
    canActivate: [roleGuard(['student'])],
    children: [
      { path: 'dashboard', component: StudentDashboardComponent },
      { path: 'profile', component: StudentProfileComponent },
      { path: 'drives', component: StudentDrivesComponent },
      { path: 'applications', component: StudentApplicationsComponent },
      { path: 'announcements', component: StudentAnnouncementsComponent },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    ],
  },
  {
    path: 'admin',
    canActivate: [roleGuard(['officer'])],
    children: [
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'drives', component: AdminDrivesComponent },
      { path: 'students', component: AdminStudentsComponent },
      { path: 'announcements', component: AdminAnnouncementsComponent },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    ],
  },
  {
    path: 'hr',
    canActivate: [roleGuard(['hr'])],
    children: [
      { path: 'dashboard', component: HrDashboardComponent },
      { path: 'drives', component: HrDrivesComponent },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    ],
  },
  { path: '**', redirectTo: 'auth/login' },
];
