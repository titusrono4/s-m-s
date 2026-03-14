
# School Management System (s-m-s)

This repository contains a full-stack School Management System with:

- **Backend API**: Built with [NestJS](https://nestjs.com/) (TypeScript, Node.js, MongoDB)
- **Frontend UI**: Built with [Angular](https://angular.dev/)

---

## Project Structure

```

### Development
```
# Run backend (NestJS) only
npm run dev:api

# Run frontend (Angular) only
npm run dev:ui

# Run both backend and frontend together (recommended for development)
npm run dev
```

---

## Running Individually

You can also run production builds individually:

```
# Backend (NestJS)
---

# Frontend (Angular)

```

---

## Frontend: sms-ui (Angular)

### Setup
```
cd sms-ui
npm install
```

### Development
```
ng serve
```
App will be available at `http://localhost:4200`.

### Build
```
ng build
```

### Testing
```
ng test    # Unit tests
ng e2e     # End-to-end tests (if configured)
```

---

## Features Overview

### Backend (API)
- Authentication & Authorization (JWT, roles, permissions)
- Organization & Branch management
- Classes, Subjects, Students, Staff management
- Grading, Performance, Timetable, Payments, Approvals
- Modular, RESTful endpoints (see `sms-api/src/`)

### Frontend (UI)
- Modern Angular SPA
- Authentication (login, register, password reset)
- Dashboard with statistics
- Management pages for classes, students, staff, subjects, grading, performance, timetable, payments, approvals, organizations, branches
- Role-based access control

---

## Development Scripts (root)

From the root folder, you can use:
```
# Start backend (NestJS) in dev mode
npm run dev:api

# Start frontend (Angular) in dev mode
npm run dev:ui

# Start both backend and frontend together (monorepo dev)
## Features Overview

# Start backend (NestJS) in production mode
npm run start:api

# Start frontend (Angular) in production mode
npm run start:ui
```

---

## License

This project is for educational and demonstration purposes.

### Backend (API)
- Authentication & Authorization (JWT, roles, permissions)
- Organization & Branch management
- Classes, Subjects, Students, Staff management
- Grading, Performance, Timetable, Payments, Approvals
- Modular, RESTful endpoints (see `sms-api/src/`)

### Frontend (UI)
- Modern Angular SPA
- Authentication (login, register, password reset)
- Dashboard with statistics
- Management pages for classes, students, staff, subjects, grading, performance, timetable, payments, approvals, organizations, branches
- Role-based access control

---

## Development Scripts (root)

From the root folder, you can use:
```
npm run dev:api   # Start backend (NestJS)
npm run dev:ui    # Start frontend (Angular)
npm run dev       # (custom/dev script)
```

---

## License

This project is for educational and demonstration purposes.

