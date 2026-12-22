# Foodayo

Foodayo is a homemade food and tiffin marketplace connecting
customers with local food providers.

## Project Status

Under active development.

## Tech Stack

| Technology | Purpose |
|---|---|
| NestJS | Backend framework |
| TypeScript | Programming language |
| PostgreSQL | Database |
| Prisma | ORM |
| Redis | Pending signups, OTPs and rate limits |
| Docker | Local infrastructure |
| Swagger | API documentation |

## Architecture

Foodayo follows a Modular Monolith architecture with
Clean Architecture principles.

The backend is organized into independent business modules,
each responsible for a specific domain within the application.

Each module is structured into four layers:

- Domain — Entities, business rules and repository interfaces.
- Application — Use cases and application logic.
- Infrastructure — Database implementations and external services.
- Presentation — Controllers and HTTP request handling.


### Example Module Structure

```text
backend/src/modules/auth/
├── domain/
├── application/
├── infrastructure/
└── presentation/
```


## Project Structure

```text
foodayo/
├── backend/
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Docker and Docker Compose

### Environment Setup

```bash
cp .env.example .env
cp backend/.env.example backend/.env
```

Update both environment files with matching database credentials.

### Start Infrastructure

```bash
docker compose up -d
```

### Start Backend

```bash
cd backend
npm ci
npx prisma generate
npx prisma migrate deploy
npm run start:dev
```

## API Documentation

Swagger UI is available at:

http://localhost:3000/api/docs

## Phone registration

For local testing set `NODE_ENV=development` in `backend/.env` to read the code
from the server console. SMS delivery still needs to be connected before deployment.

1. POST `/api/v1/auth/register` with `full_name`, international `phone` (such as
   `+919876543210`), `password`, `role` (CUSTOMER or FOOD_PROVIDER) and optional
   `email`. Save `data.registration_id` from the 201 response. The first OTP is
   generated automatically. No database user exists yet.
2. POST `/api/v1/auth/verify-otp` with
   `{"registration_id":"<uuid>","otp":"123456"}`. A successful response includes
   `data.id`, `data.phone` and `data.phone_verified`. The client can discard the UUID.
3. To replace a code, POST `/api/v1/auth/send-otp` with
   `{"registration_id":"<uuid>"}`. Both send endpoints return `data.otp_expires_in`
   in seconds. Each code lasts up to five minutes. Resending preserves the original
   15-minute signup deadline. Restart registration on `REGISTRATION_EXPIRED`.

Each phone has a 60-second send cooldown and five verification attempts per
15-minute window, shared across signups. Redis loss requires starting over.
Existing unverified PostgreSQL rows still reserve their phone numbers. Review
and resolve those separately before rollout. Old phone-only OTPs cannot be used.

To test with disposable PostgreSQL and Redis instances, configure `DATABASE_URL`,
`REDIS_HOST` and `REDIS_PORT` in the backend, apply migrations, then run
`npm run build` and `REGISTRATION_TEST=1 node --test test/registration.integration.mjs`.

## Development Roadmap

### Infrastructure
- [x] Backend architecture
- [x] PostgreSQL integration
- [x] Prisma ORM setup
- [x] Redis integration
- [x] Docker Compose setup
- [x] Swagger documentation

### Backend
- [ ] Authentication and authorization (In Progress)
- [ ] Customer management
- [ ] Food provider management
- [ ] Food listing and management
- [ ] Cart management
- [ ] Order management
- [ ] Payment integration
- [ ] Reviews and ratings
- [ ] Notifications
- [ ] Admin management

### Frontend
- [ ] Customer application
- [ ] Food provider application
- [ ] Admin dashboard