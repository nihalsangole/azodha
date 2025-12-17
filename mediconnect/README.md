# MediConnect - Healthcare Platform

## Overview

This is a healthcare scheduling and clinical notes platform I built for managing patient appointments and doctor notes. It uses microservices architecture with separate databases for each service.

The system handles patient registration, doctor management, appointment scheduling, and clinical notes while keeping everything HIPAA compliant. I put a lot of effort into security, especially around PHI (Protected Health Information) since healthcare data is super sensitive.

## What This Does

Basically, it's a simplified EMR (Electronic Medical Records) application focused on scheduling and notes. Patients can register, book appointments with doctors, and doctors can create clinical notes. Everything is logged for compliance.

## Architecture

The system is split into 6 services:

- **API Gateway** (port 5000) - This is the main entry point. All HTTP requests come here first
- **Auth Service** (TCP port 3005) - Handles user registration and login, generates JWT tokens
- **Patient Service** (TCP port 3001) - Manages patient records
- **Doctor Service** (TCP port 3002) - Manages doctor profiles
- **Appointment Service** (TCP port 3003) - Handles appointment scheduling
- **Notes Service** (TCP port 3004) - Clinical notes (this is where PHI protection is critical)

Each service has its own PostgreSQL database. This gives us better isolation and we can scale each service independently.

## Tech Stack

- **Node.js** 20.x
- **NestJS** 10.x - I used this for the microservices framework
- **PostgreSQL** 15 - Separate database for each service
- **TypeORM** - For database operations
- **JWT** - For authentication
- **Docker** - For local development

## Setup

### Prerequisites

You'll need:

- Node.js 20 or higher
- PostgreSQL 15
- Docker (optional but recommended)
- npm

### Installation

1. Clone the repo:

```bash
git clone <repo-url>
cd mediconnect
```

2. Install dependencies:

```bash
npm install
```

3. Setup environment:

```bash
cp .env.example .env
# Edit .env with your database credentials
```

4. Start PostgreSQL:

```bash
docker-compose up -d postgres
```

5. Run migrations (if needed):

```bash
npm run migration:run
```

Actually, in development mode TypeORM will auto-create tables if you have synchronize enabled. The migrations are there for production.

6. Start the services:

You can run each service separately:

```bash
# Terminal 1
npm run start:auth

# Terminal 2
npm run start:patient

# Terminal 3
npm run start:doctor

# Terminal 4
npm run start:appointment

# Terminal 5
npm run start:notes

# Terminal 6
npm run start:gateway
```

Or use Docker Compose:

```bash
docker-compose up -d
```

## How Authentication Works

The authentication flow is pretty straightforward:

1. User registers or logs in through the API Gateway
2. API Gateway sends a TCP message to the Auth Service
3. Auth Service validates credentials and generates a JWT token
4. Client gets the token and uses it for subsequent requests
5. API Gateway validates the JWT on every request
6. If valid, it checks the user's role (Patient/Doctor/Admin)
7. Then it forwards the request to the appropriate microservice via TCP

The JWT contains the user ID, email, and role. The microservices don't do any authentication - they trust the API Gateway. This keeps things simple.

## API Endpoints

All endpoints are at `http://localhost:5000`

### Auth

- `POST /auth/sign-up` - Register new user
- `POST /auth/sign-in` - Login and get JWT token
- `GET /auth/profile` - Get current user profile (requires auth)

### Patients

- `POST /patients` - Create patient profile (Patient or Admin only)
- `GET /patients` - List all patients (Doctor or Admin only)
- `GET /patients/:id` - Get patient by ID
- `PATCH /patients/:id` - Update patient profile
- `DELETE /patients/:id` - Delete patient (Admin only)

### Doctors

- `POST /doctors` - Create doctor profile (Doctor or Admin only)
- `GET /doctors` - List all doctors
- `GET /doctors/available` - Get available doctors
- `GET /doctors/:id` - Get doctor by ID

### Appointments

- `POST /appointments` - Create appointment (Patient or Admin)
- `GET /appointments` - List all appointments
- `GET /appointments/patient/:id/upcoming` - Get patient's upcoming appointments
- `GET /appointments/doctor/:id/upcoming` - Get doctor's upcoming appointments
- `POST /appointments/:id/confirm` - Confirm appointment (Doctor or Admin)
- `POST /appointments/:id/cancel` - Cancel appointment

### Notes

- `POST /notes` - Create clinical note (Doctor or Admin only)
- `GET /notes` - List all notes (Doctor or Admin)
- `GET /notes/patient/:id` - Get notes for a patient
- `GET /notes/doctor/:id` - Get notes by doctor
- `GET /notes/:id` - Get note by ID

## Testing

### Quick Test

1. Register a user:

```bash
curl -X POST http://localhost:5000/auth/sign-up \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!",
    "role": "patient",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

2. Login:

```bash
curl -X POST http://localhost:5000/auth/sign-in \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!"
  }'
```

Save the token from the response.

3. Use the token:

```bash
TOKEN="<your-token-here>"

curl -X POST http://localhost:5000/patients \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "test@example.com",
    "phone": "+1234567890",
    "dateOfBirth": "1990-01-01",
    "gender": "male"
  }'
```

## Database Structure

There are 5 separate databases:

1. **mediconnect_gateway_db** - Users and authentication
2. **mediconnect_patient_db** - Patient records
3. **mediconnect_doctor_db** - Doctor profiles
4. **mediconnect_appointment_db** - Appointments
5. **mediconnect_notes_db** - Clinical notes (PHI protected)

Each service only accesses its own database. This is the "database per service" pattern.

## Security Features

- **JWT Authentication** - Tokens expire after 24 hours
- **Password Hashing** - Using bcrypt with 10 salt rounds
- **Account Lockout** - After 5 failed login attempts, account is locked for 30 minutes
- **PHI Protection** - All logs are sanitized to remove sensitive data
- **Audit Logging** - Every important operation is logged
- **Role-Based Access** - Three roles: Patient, Doctor, Admin

## Development

### Project Structure

```
mediconnect/
├── apps/
│   ├── api-gateway/      # HTTP REST API
│   ├── auth-service/     # Authentication (TCP)
│   ├── patient-service/  # Patient management (TCP)
│   ├── doctor-service/   # Doctor management (TCP)
│   ├── appointment-service/ # Appointments (TCP)
│   └── notes-service/    # Clinical notes (TCP)
├── libs/
│   ├── shared/           # DTOs, interfaces, enums
│   └── common/           # Guards, filters, utilities
└── docs/                 # Documentation
```

### Running Tests

```bash
# Unit tests
npm test

# Coverage
npm run test:cov

# E2E tests
npm run test:e2e
```

## Troubleshooting

### Services won't start

Check if ports are already in use:

```bash
lsof -i :5000
lsof -i :3001
```

### Database connection errors

Make sure PostgreSQL is running:

```bash
docker-compose ps postgres
```

### JWT validation fails

Check that JWT_SECRET is set in .env and is the same across all services.

## Documentation

I've created several documentation files in the `docs/` folder:

- `AUTH_FLOW.md` - Detailed authentication flow
- `TEST_AUTH_FLOW.md` - Testing guide
- `ARCHITECTURE.md` - Architecture overview
- `TCP_COMMUNICATION_GUIDE.md` - How TCP communication works
- `DATABASE_ARCHITECTURE.md` - Database design

## Known Issues

- Some TypeScript errors might show up during build, but the code runs fine
- The circuit breaker for insurance API is mocked for now
- Some endpoints might need more validation

## Future Improvements

- Add message queues for async communication
- Implement event sourcing for better audit trails
- Add more comprehensive tests
- Improve error messages
- Add rate limiting per user (not just per IP)

## License

This is a private project. Not for public use.

## Contact

If you have questions, check the docs folder or open an issue.

---

Built with NestJS and PostgreSQL. Took me a while to get the microservices communication right, but it's working now!
