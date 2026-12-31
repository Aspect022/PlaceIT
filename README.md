# PlaceIt

Smart campus placement portal built with the MEAN stack.

## What Is Included

- Express REST API with JWT auth, role middleware, Zod validation, Mongoose models, file upload, and analytics endpoints.
- Angular standalone frontend with auth flow, role guards, HTTP interceptor, student/admin/HR pages, dashboards, and Chart.js analytics.
- Seed script with officer, HR, student, company, drive, application, and announcement demo data.

## Project Structure

```txt
server/   Express + MongoDB API
client/   Angular application
```

## Setup

1. Install dependencies:

```bash
npm run install:all
```

2. Create `server/.env` from `server/.env.example`.

3. Start MongoDB locally or set `MONGO_URI` to MongoDB Atlas.

4. Seed demo data:

```bash
npm run seed
```

5. Run the app:

```bash
npm run dev
```

Frontend: `http://localhost:4200`

Backend: `http://localhost:5000/api/health`

## Demo Accounts

All seeded accounts use `Password123`.

- Officer: `officer@placeit.edu`
- HR: `hr@techvista.com`
- Student: `nisha@placeit.edu`

## Core Workflows

- Students complete profiles, view eligible drives, apply, and track application rounds.
- Placement officers create drives, view analytics, manage students, and publish announcements.
- HR users create company drives, view candidates, and move applicants across rounds.

## License

[MIT](LICENSE)
