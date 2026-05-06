# PlaceIt — Smart Campus Placement Portal
### Product Requirements Document (PRD)
**Version:** 1.0 | **Stack:** MEAN (MongoDB · Express · Angular · Node.js)

---

## 1. Problem Statement

College placement cells manage hundreds of students, dozens of companies, and multiple interview rounds — mostly via spreadsheets and WhatsApp groups. Students have no single place to track their applications, prep status, or interview feedback. Placement officers can't get a live dashboard of who is placed, who is still active, or which companies are coming next week.

**PlaceIt** solves this with a role-based web portal that brings students, placement officers, and company HR onto one platform.

---

## 2. Goals

| Goal | Success Metric |
|------|---------------|
| Students can track all their applications in one place | ≥ 80% of students have updated status per drive |
| Placement cell gets a live dashboard | Zero manual spreadsheet updates needed |
| Companies can post JDs and view shortlists | HR can log in, post, and see applicants |
| Showcases full MEAN stack for resume / interviews | All 4 layers of MEAN actively used |

---

## 3. User Roles

### 3.1 Student
- Register/login with college email
- Build and maintain profile (resume upload, CGPA, skills, projects)
- Browse active job drives
- Apply for drives and track application status
- View interview round outcomes and feedback
- See placement stats of peers (anonymized)

### 3.2 Placement Officer (Admin)
- Full dashboard: placed count, active drives, pending shortlists
- Create and manage company drives
- Upload / download shortlists (CSV)
- Move students across interview rounds
- Broadcast announcements to students
- View analytics: department-wise, CGPA-wise, branch-wise placements

### 3.3 Company HR
- Register company and login (approved by placement officer)
- Post job descriptions (JD) with eligibility criteria
- View applied student list
- Shortlist / reject candidates per round
- Add round-wise feedback

---

## 4. Core Features & Modules

### Module 1 — Auth & Profiles
- JWT-based authentication (access + refresh tokens)
- Role-based route guards in Angular (`CanActivate`)
- HTTP Interceptor for auto-attaching Bearer tokens
- Student profile: personal info, skills (tag input), resume PDF upload (Multer)
- Profile completion percentage widget

### Module 2 — Drive Management
- Placement Officer creates a **Drive** (company, JD, CTC, eligibility: min CGPA, branches, graduation year)
- Drive has a status lifecycle: `Upcoming → Open → In Progress → Completed`
- Students can view eligible drives (filtered automatically by their profile)
- One-click **Apply** — application stored in MongoDB with `appliedAt` timestamp

### Module 3 — Application & Round Tracker
- Each application has a `status` field: `Applied → Shortlisted → R1 → R2 → R3 → Offer → Rejected`
- Placement Officer moves candidates between rounds with optional feedback notes
- Students see a **Kanban-style** status board of all their applications
- Email notification hook (NodeMailer) on status change (bonus feature)

### Module 4 — Admin Dashboard
- Live counters: total registered students, total placed, active drives
- Bar chart: Placed vs Not Placed per department (Chart.js via `ng2-charts`)
- Table: All drives with status, company name, offer count
- Quick action buttons: Create Drive, Upload Shortlist CSV, Announce

### Module 5 — Announcements
- Placement Officer publishes announcements (title, body, attached PDF optional)
- Students see a feed of announcements on their home page
- Badge counter on the bell icon for unread announcements

### Module 6 — Company Portal
- Separate login route for HR users
- HR Dashboard: drives they created, applicant counts per round
- Candidate cards with resume view inline (PDF viewer)
- Bulk shortlist action (checkboxes + "Move to next round" button)

---

## 5. MongoDB Schema Design

```js
// users.collection
{
  _id, name, email, passwordHash, role: "student" | "officer" | "hr",
  collegeId, department, graduationYear, cgpa,
  skills: [String], resumeUrl, isApproved, createdAt
}

// companies.collection
{
  _id, name, website, hrUserId (ref: users), logoUrl,
  isApproved, createdAt
}

// drives.collection
{
  _id, companyId (ref: companies), title, description,
  ctc, jobType: "FTE" | "Intern" | "Both",
  eligibility: { minCGPA, branches: [String], graduationYear },
  rounds: [{ name, description }],
  status: "upcoming" | "open" | "in_progress" | "completed",
  applicationDeadline, createdBy (ref: users), createdAt
}

// applications.collection
{
  _id, studentId (ref: users), driveId (ref: drives),
  status: "applied" | "shortlisted" | "r1" | "r2" | "r3" | "offer" | "rejected",
  currentRound: Number,
  roundFeedback: [{ round: Number, note: String, updatedBy, updatedAt }],
  appliedAt, updatedAt
}

// announcements.collection
{
  _id, title, body, attachmentUrl,
  createdBy (ref: users), createdAt
}
```

---

## 6. Angular Module & Routing Plan

```
AppModule
│
├── AuthModule (lazy)               /auth/login  /auth/register
│
├── StudentModule (lazy, guard: student)
│   ├── DashboardComponent          /student/dashboard
│   ├── ProfileComponent            /student/profile
│   ├── DrivesComponent             /student/drives
│   ├── ApplicationsComponent       /student/applications
│   └── AnnouncementsComponent      /student/announcements
│
├── AdminModule (lazy, guard: officer)
│   ├── DashboardComponent          /admin/dashboard
│   ├── DrivesListComponent         /admin/drives
│   ├── DriveDetailComponent        /admin/drives/:id
│   ├── StudentsComponent           /admin/students
│   └── AnnouncementsComponent      /admin/announcements
│
└── HRModule (lazy, guard: hr)
    ├── DashboardComponent          /hr/dashboard
    ├── MyDrivesComponent           /hr/drives
    └── CandidatesComponent         /hr/drives/:id/candidates
```

**Angular Concepts You'll Showcase:**
- `RouterModule` with lazy loading (`loadChildren`)
- `AuthGuard` using `CanActivate` + role checks
- `HttpInterceptor` for JWT headers + 401 redirect
- `ReactiveFormsModule` for all forms (drive creation, profile, etc.)
- Custom `Pipe` for status badge colors
- Angular `Signals` or `RxJS BehaviorSubject` for auth state
- `ng2-charts` for analytics charts

---

## 7. Express REST API Endpoints

### Auth
```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/refresh
```

### Users / Profile
```
GET    /api/users/me
PUT    /api/users/me
POST   /api/users/me/resume          (file upload)
GET    /api/users                    (admin only)
```

### Drives
```
GET    /api/drives                   (filtered by eligibility for students)
GET    /api/drives/:id
POST   /api/drives                   (officer/hr)
PUT    /api/drives/:id               (officer/hr)
DELETE /api/drives/:id               (officer)
```

### Applications
```
POST   /api/drives/:id/apply         (student)
GET    /api/drives/:id/applications  (officer/hr)
GET    /api/applications/mine        (student)
PUT    /api/applications/:id/status  (officer/hr — move round / reject / offer)
```

### Announcements
```
GET    /api/announcements
POST   /api/announcements            (officer)
DELETE /api/announcements/:id        (officer)
```

---

## 8. Project Folder Structure

```
placeit/
├── server/                         ← Node + Express backend
│   ├── src/
│   │   ├── config/                 db.js, env.js
│   │   ├── middleware/             auth.middleware.js, upload.middleware.js
│   │   ├── models/                 user.model.js, drive.model.js, etc.
│   │   ├── routes/                 auth.routes.js, drives.routes.js, etc.
│   │   ├── controllers/            auth.controller.js, drives.controller.js, etc.
│   │   └── utils/                  jwt.util.js, mailer.util.js
│   ├── .env
│   └── package.json
│
├── client/                         ← Angular frontend
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/               interceptors/, guards/, services/auth.service.ts
│   │   │   ├── shared/             components/, pipes/, models/
│   │   │   ├── features/
│   │   │   │   ├── auth/
│   │   │   │   ├── student/
│   │   │   │   ├── admin/
│   │   │   │   └── hr/
│   │   │   ├── app.routes.ts
│   │   │   └── app.config.ts
│   │   └── environments/
│   └── package.json
│
└── README.md
```

---

## 9. Tech Stack Summary

| Layer | Technology | Why |
|-------|-----------|-----|
| **M** — Database | MongoDB (Mongoose ODM) | Flexible schema for drives, nested round tracking |
| **E** — Server | Express.js | REST API, middleware, Multer for file uploads |
| **A** — Frontend | Angular 17+ (Standalone components) | Component architecture, routing, reactive forms |
| **N** — Runtime | Node.js | JS full-stack, JWT, bcrypt |
| Auth | JWT (jsonwebtoken + bcrypt) | Stateless, role-based |
| File Storage | Local / Cloudinary | Resume PDFs |
| Charts | ng2-charts (Chart.js) | Admin analytics |
| Styling | Tailwind CSS + Angular Material | Fast, consistent UI |
| Dev Tools | Nodemon, Angular CLI, Concurrently | DX |

---

## 10. Development Phases

### Phase 1 — Foundation (Week 1)
- [ ] MongoDB Atlas cluster setup
- [ ] Express server scaffold (routes, middleware, env)
- [ ] User model + Auth APIs (register, login, JWT)
- [ ] Angular project init, `app.routes.ts`, `AuthGuard`, `HttpInterceptor`
- [ ] Login + Register pages (Reactive Forms)

### Phase 2 — Core Features (Week 2–3)
- [ ] Student profile CRUD + resume upload
- [ ] Drive model + CRUD APIs
- [ ] Admin: Create drive, view all students
- [ ] Student: Browse and apply to drives
- [ ] Application model + status tracking APIs

### Phase 3 — Dashboards & Rounds (Week 4)
- [ ] Admin dashboard with Chart.js analytics
- [ ] Round management (move candidates, add feedback)
- [ ] Student applications Kanban board
- [ ] HR portal: post JD, view & shortlist candidates

### Phase 4 — Polish (Week 5)
- [ ] Announcements module
- [ ] Email notifications (Nodemailer)
- [ ] Input validation (Zod server-side, Angular Validators client-side)
- [ ] Responsive design audit
- [ ] Deploy: Render (backend) + Vercel (Angular) + MongoDB Atlas

---

## 11. What This Project Demonstrates in Interviews

| Skill | Where in Project |
|-------|-----------------|
| MongoDB schema design | Nested round tracking, population queries |
| Express REST patterns | CRUD, file upload middleware, role guards |
| Angular routing & lazy loading | 3 separate role modules |
| Angular reactive forms | Drive creation, profile forms with validators |
| HTTP Interceptors | JWT auto-attach, error handling |
| Route Guards (CanActivate) | Role-based protected routes |
| RxJS | Auth state stream, HTTP observables |
| JWT Auth (full cycle) | Access + refresh tokens |
| File uploads | Resume PDF via Multer → Cloudinary |
| Charts & analytics | Admin dashboard with ng2-charts |

---

## 12. Stretch Goals (Post-MVP)

- [ ] Real-time notifications via Socket.io (new drive posted → all eligible students get a ping)
- [ ] Resume parser (extract skills/CGPA from uploaded PDF using a simple regex or AI API call)
- [ ] Student peer comparison (anonymous rank within department)
- [ ] Calendar view for upcoming drive schedules
- [ ] Export placed student list as Excel/CSV (admin)
- [ ] Docker Compose setup for full-stack local dev

---

*PRD Author: Jayesh | Stack: MEAN | Target: College Placement Portal*
