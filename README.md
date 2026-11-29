# Campus Hub

Campus Hub is a small web campus application for **ISET Kelibia**, built with **Angular 22** (standalone components) and **json-server** as a fake REST API. Everything in the app is in English.

## Features

### Student

- View announcements, courses, classrooms and reservations.
- See the latest announcements on the home page.
- Search, filter and sort announcements.

### Teacher

- Everything a student can do.
- Add, edit and delete announcements.
- Book a classroom / lab (with time-slot conflict detection).
- Delete their own reservations.

### Administrator

- Everything a teacher can do.
- Add, edit and delete courses.
- Delete all reservations.
- View the dashboard (statistics and CSS bars).

### Visitor (not signed in)

- Home page, course list, classroom list and reservations.
- A message invites signing in to view announcements.

## Classrooms & sections

Every academic section has classrooms plus **7 computer labs** (Computer Lab 1–7). The classroom name prefix depends on the section:

- **Computer Science (INF)** — classrooms **B01–B14** and **B101–B114**
- **Mechanical Engineering (A)** — classrooms **A01–A14** and **A101–A114**
- **Industrial Process Engineering (C)** — classrooms **C01–C14** and **C101–C114**

Sections:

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

> Passwords are stored in plain text in `db.json`: this is a simulated login for a course project, with no real security.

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

Then open [http://localhost:4200](http://localhost:4200). The API is available at [http://localhost:3000](http://localhost:3000) (for example `http://localhost:3000/rooms`).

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
│   └── images/                 # app images (SVG): hero, classrooms, labs, sections, logo…
└── src/
    ├── styles.css              # global design system (tokens, buttons, cards, tables, forms, images, responsive)
    └── app/
        ├── app.ts / app.html   # root component: header, router-outlet, footer
        ├── app.config.ts       # provideRouter + provideHttpClient
        ├── app.routes.ts       # all application routes
        ├── models/             # TypeScript interfaces (user, announcement, course, room, reservation)
        ├── services/           # HTTP access (announcement-api, course-api, room-api, reservation-api, auth)
        ├── layout/             # header and footer components
        └── pages/              # login, home, announcements, courses, rooms, dashboard
```
