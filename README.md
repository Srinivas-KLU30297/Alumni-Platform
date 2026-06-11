# Alumni Networking Platform — High-Traffic Backend & Cloud Infrastructure

A full-stack alumni networking platform with a microservices backend, role-based access control, and cloud deployment on AWS. Built across the complete SDLC — from schema design to production monitoring.

## Features

- **User profiles** with role-based access control (RBAC) — students, alumni, admins
- **Job board** — post, browse, and apply for opportunities
- **Event management** — create and register for alumni events
- **Payment workflows** — ACID-compliant distributed transactions
- **20+ documented REST API endpoints** with full Postman coverage

## Architecture

```
Client
  ↓
API Gateway
  ↓
┌─────────────────┬──────────────────┬─────────────────┐
│  User Service   │   Job Service    │  Event Service  │
│  (Spring Boot)  │   (Node/Express) │  (Spring Boot)  │
└────────┬────────┴────────┬─────────┴────────┬────────┘
         ↓                 ↓                  ↓
      MySQL            MySQL              MySQL
         ↓
   AWS EC2 + S3
```

## Key results

- **30% latency reduction** on high-traffic endpoints via SQL indexing and prepared statements
- **20+ API endpoints** documented with Postman
- **Automated CI/CD** — zero-touch releases via Jenkins + GitHub Actions
- **ACID-compliant** distributed transactions for payment workflows

## Tech stack

| Layer | Tools |
|---|---|
| Backend services | Java (Spring Boot), Node.js (Express.js) |
| Database | MySQL — normalized schema, indexed queries |
| Cloud | AWS EC2 (compute), AWS S3 (storage), IAM |
| DevOps | Docker, Jenkins, GitHub Actions |
| Security | JWT authentication, RBAC |
| API docs | Postman |

## Setup

```bash
git clone https://github.com/Srinivas-KLU30297/Alumni-Platform.git
cd Alumni-Platform

# Spring Boot service
cd user-service
mvn spring-boot:run

# Node.js service
cd ../job-service
npm install && npm start
```

Configure `application.properties` / `.env` with your MySQL and AWS credentials before running.

## API Endpoints (sample)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login + JWT token |
| GET | `/api/jobs` | Browse job listings |
| POST | `/api/jobs` | Post a new job (alumni only) |
| GET | `/api/events` | List upcoming events |
| POST | `/api/events/register` | Register for an event |

Full Postman collection available in `/docs`.

## Author

**Kancharla Jo Srinivas** — [LinkedIn](https://www.linkedin.com/in/kancharla-jo-srinivas-08736a360/) · [GitHub](https://github.com/Srinivas-KLU30297)  
B.Tech CSE, KL University (2023–2027) · CGPA 8.64
