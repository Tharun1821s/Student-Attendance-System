# AttendTrack — Student Attendance System (MERN Stack)

A full-stack Student Attendance System built with **MongoDB**, **Express.js**, **React (Vite + Tailwind CSS)**, and **Node.js**, featuring **separate login portals** and role-isolated dashboards for **Students** and **Staff**.

## Features

- **Separate Login Portals**:
  - **Student Portal** (`/student/login`): Sign in with Roll Number or Email (`POST /api/auth/student/login`).
  - **Staff Portal** (`/staff/login`): Sign in with Staff ID or Email (`POST /api/auth/staff/login`).
  - Cross-portal login attempts are blocked with explicit `403` guidance.
- **Staff Dashboard** (`/staff/*`):
  - Overview of assigned subjects and registered students.
  - Create subjects, register new student accounts, and manage subject enrollment.
  - Mark or update daily attendance (`Present`, `Late`, `Absent`) with remarks and bulk actions.
  - View subject-wise student attendance percentages (highlighting `< 75%`) and export reports as CSV.
- **Student Dashboard** (`/student/*`):
  - Overall attendance percentage summary and low-attendance warning (`< 75%`).
  - Subject-wise attendance breakdown and filterable date-by-date attendance log.

## Running Locally

### 1. Backend (`server/`)
```bash
cd server
npm install
# server/.env is pre-configured with USE_IN_MEMORY_DB=true for instant local testing
# To use MongoDB Atlas or local MongoDB, set USE_IN_MEMORY_DB=false and update MONGODB_URI in server/.env
npm run dev
```

### 2. Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Demo Credentials (auto-seeded when `USE_IN_MEMORY_DB=true`)
- **Staff**: `STF001` / `password123`
- **Student**: `CS2024001` / `password123`

## Verification
- Backend API integration tests: `cd server && npm test`
- Frontend production build: `cd client && npm run build`
