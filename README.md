# Campus Hub

Campus Hub is a faculty portal for **ISET Kelibia**, built with **Angular 22** (standalone components) and **json-server** as a fake REST API. The interface is in English.

## Features

### Visitor (not signed in)

- Home page with campus presentation and latest announcements.
- Read announcements.
- Sign in or create a student account.

### Student

- Choose an academic year (Year 1, Year 2, Year 3); the choice is saved to the account.
- See only the courses for the selected year, with day, time and room.
- View a weekly timetable.
- Search, filter and sort announcements.
- View approved room reservations.

### Teacher

- See only the courses assigned to them, with day, time and room.
- View a weekly teaching timetable.
- Add, edit and delete their own announcements.
- Request a classroom / lab booking; an administrator must approve it.
- See the status of their booking requests and delete their own reservations.
- Course title suggestions come from their own courses.

### Administrator

- Manage courses (year, teacher, credits, schedule, room) with time-conflict checks.
- Add teacher accounts from the **Users** page; view and delete non-admin accounts.
- Approve or reject teacher booking requests, with an optional rejection reason.
- Manage all announcements and reservations.
- Dashboard with statistics, pending approvals, and activity charts.

## Academic structure

Every section has classrooms plus **7 computer labs** (Computer Lab 1–7). Room name prefixes:

| Section | Name | Room prefix |
| --- | --- | --- |
| **INF** | Computer Science | B |
| **A** | Mechanical Engineering | A |
| **C** | Industrial Process Engineering | C |

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| administrator | admin@campus.tn | admin123 |
| teacher | teacher@campus.tn | teacher123 |
| student | student@campus.tn | student123 |

> Passwords are stored in plain text in `db.json`. This is a simulated login for a course project, with no real backend security. Route guards and role checks are client-side only.

## Run the project

Two terminals are needed at the project root. Install dependencies first:

```bash
npm install
```

**Terminal 1 — json-server API (port 3000)**

```bash
npm run api
```

**Terminal 2 — Angular app (port 4200)**

```bash
npm start
```

Then open [http://localhost:4200](http://localhost:4200). The API is available at [http://localhost:3000](http://localhost:3000).

To build the project:

```bash
npm run build
```

## Project structure

```text
campus-hub/
├── db.json                     # json-server data (users, announcements, courses, rooms, reservations)
├── public/
│   ├── favicon.ico
│   └── images/                 # SVG images: hero, classrooms, labs, sections, logo…
└── src/
    ├── styles.css              # global design system
    └── app/
        ├── app.ts / app.html   # root component: header, router-outlet, footer
        ├── app.config.ts       # provideRouter + provideHttpClient
        ├── app.routes.ts       # routes with auth/admin guards
        ├── guards/             # authGuard, adminGuard
        ├── models/             # TypeScript interfaces (user, announcement, course, room, reservation)
        ├── services/           # HTTP access (announcement-api, course-api, room-api, reservation-api, auth)
        ├── layout/             # header and footer components
        └── pages/              # home, login, register, announcements, courses, rooms, dashboard, users
```
