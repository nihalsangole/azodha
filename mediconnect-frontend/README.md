# MediConnect Angular frontend

Small Angular app that talks to the MediConnect NestJS backend.  
I mainly built it to prove the API works end‑to‑end, so it stays pretty simple.

## What it does

- **Login page** that calls `POST /auth/sign-in` on `http://localhost:5000`
- stores the JWT and user info in `localStorage`
- **Patient dashboard**
  - shows who is logged in
  - lets you type a patient id and fetch upcoming appointments from `/appointments/patient/:id/upcoming`
- **Doctor dashboard**
  - shows logged in doctor
  - lets you type a doctor id and load upcoming appointments
  - can create a basic clinical note by posting to `/notes`

Right now you have to know the patient/doctor ids yourself. For a real app
I would resolve those from the API but this is good enough for the assignment.

## How to run

1. Start the MediConnect backend first (API gateway on port `5000`).
2. From this folder:

```bash
npm install
npm start
```

Then open `http://localhost:4200` in the browser.

## Rough structure

- `src/app/core/api.service.ts` – wraps `HttpClient`, handles login and simple API calls
- `src/app/core/auth.guard.ts` – checks JWT and (light) role check on routes
- `src/app/auth/login` – login screen
- `src/app/patient/patient-dashboard` – patient view for upcoming appointments
- `src/app/doctor/doctor-dashboard` – doctor view + quick note form

I didn’t add state management or Angular Material here, just basic forms and HTTP.
