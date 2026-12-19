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
| Redis | OTP storage |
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