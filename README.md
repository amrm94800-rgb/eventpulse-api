# EventPulse API

EventPulse is a REST API for event discovery and attendee management.

The project provides authentication, role-based authorization, event management, event publishing and cancellation, ticket capacity management, attendee registrations, reviews, validation, centralized error handling, automated tests, and deployment-ready configuration.

## Tech Stack

- Node.js
- Express
- Local JSON datastore
- JWT authentication
- Zod validation
- Jest
- Supertest
- Helmet
- CORS
- Express Rate Limit
- Morgan

## Features

- User registration and login
- JWT-based authentication
- Role-based authorization
- Attendee, Organizer, and Admin roles
- Event CRUD operations
- Event publishing and cancellation
- Event search and filtering
- Pagination
- Event capacity management
- Attendee registration and cancellation
- Organizer registration management
- Event reviews
- Average event ratings
- Input validation with Zod
- Centralized error handling
- HTTP security headers with Helmet
- CORS configuration
- Rate limiting
- Automated API tests

## Getting Started

### 1. Install dependencies

```bash
npm install

2. Create environment file

Copy .env.example to .env.

cp .env.example .env

On Windows, you can also create .env manually using the values from .env.example.

3. Seed the database
npm run seed

Expected output:

Seed data created.
4. Start the development server
npm run dev

The API runs on:

http://localhost:3000
Health Check

The health endpoint does not require authentication.

GET /health

Example response:

{
  "status": "ok",
  "service": "eventpulse-api"
}
Testing

Run the automated test suite with:

npm test

The test suite covers:

Health endpoint
User registration
User login
Authentication
Profile retrieval
Role authorization
Event creation
Event publishing
Event updating
Event listing
Registration capacity
Duplicate registration prevention
Reviews
Duplicate review prevention
Organizer ownership authorization

Current test result:

Test Suites: 1 passed, 1 total
Tests:       7 passed, 7 total
Demo Accounts

After running the seed command:

Role	Email	Password
Admin	admin@eventpulse.test	Admin123!
Organizer	organizer@eventpulse.test	Organizer123!
Attendee	attendee@eventpulse.test	Attendee123!
Authentication

Protected endpoints require a JWT access token.

Send the token using the Authorization header:

Authorization: Bearer YOUR_TOKEN

Example:

GET /api/auth/me
Authorization: Bearer YOUR_TOKEN
Core Endpoints
Health
GET /health
Authentication
POST /api/auth/register
POST /api/auth/login
GET /api/auth/me
Events
GET /api/events
GET /api/events/:id


POST /api/events
PATCH /api/events/:id
DELETE /api/events/:id


POST /api/events/:id/publish
POST /api/events/:id/cancel
Event Permissions
Create: Organizer / Admin
Update: Event owner / Admin
Delete: Event owner / Admin
Publish: Event owner / Admin
Cancel: Event owner / Admin
Registrations
POST /api/events/:id/register
DELETE /api/events/:id/register
GET /api/events/:id/registrations
GET /api/users/me/registrations
Registration Permissions
Register: Attendee / Admin
Cancel own registration: Attendee
View event registrations: Event owner / Admin

The API prevents:

Duplicate registrations
Registration after capacity is reached
Reviews
POST /api/events/:id/reviews
GET /api/events/:id/reviews

Only registered attendees can review an event, and each attendee can review an event once.

Event Search and Pagination

Events support search, filtering, date ranges, and pagination.

Example:

GET /api/events?search=tech&category=Technology&status=published&page=1&limit=10

Supported query parameters:

search
category
status
from
to
page
limit
Roles
Attendee

Can:

Browse published events
Register for events
Cancel own registration
View own registrations
Review registered events
Organizer

Can:

Browse events
Create events
Manage own events
Publish own events
Cancel own events
View registrations for own events
Admin

Can:

Manage all events
Manage registrations
Perform administrative event operations
Event Status

Events can have the following statuses:

draft
published
cancelled

New events are created as draft.

They can then be published or cancelled by the event owner or an admin.

Error Handling

Errors use a consistent response format:

{
  "error": {
    "message": "Validation failed",
    "details": []
  }
}

Examples of HTTP errors include:

400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
Security

The API includes:

JWT authentication
Role-based authorization
Ownership checks
Helmet security headers
CORS configuration
Rate limiting
Request validation with Zod
Password hashing with bcrypt

Production environments require a JWT_SECRET.

Environment Variables

Example .env configuration:

NODE_ENV=development
PORT=3000
DATABASE_FILE=./data/eventpulse.json
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=1d
CORS_ORIGIN=*

Do not commit .env or database files to source control.

Available NPM Scripts
npm install
npm run seed
npm run dev
npm start
npm test
Development
npm run dev
Production
npm start
Tests
npm test
Seed
npm run seed
API Base URL
http://localhost:3000

Example:

GET http://localhost:3000/health
Project Status

EventPulse API implements the required backend functionality including authentication, authorization, event management, registrations, reviews, validation, error handling, security middleware, automated testing, and environment-based configuration.