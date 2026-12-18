# VQueue – Smart Queue Management System

VQueue is a MERN application for joining public-service queues remotely, tracking a token, and managing service counters. The project uses a React/Vite frontend, an Express API, and MongoDB.

## Problem Statement
People often spend time waiting in person without knowing how long the queue will take. Staff also need a clear way to call, complete, or skip queue tokens while keeping a public display current.

## Project Objectives
- Let customers check service queues and join remotely.
- Show token status, queue position, and approximate waiting and arrival times.
- Give administrators queue and service-hour controls.
- Display the serving token and upcoming tokens without publishing customer details.

## Features
- Registration and login using bcrypt password hashing and JWT authentication.
- Role-protected admin operations.
- Customer service cards, remote queue entry, duplicate active-token prevention, cancellation, and polling-based token tracking.
- Current serving number, people ahead, approximate wait, progress indicator, and travel-buffer arrival recommendation.
- Admin queue history, call-next, complete/skip, appointment-time overrides, service open/closed state, service duration, and operating hours.
- Public display with current token, counter, live clock, and upcoming token numbers.
- Admin daily analytics from stored queue records, including completed/cancelled counts, average wait, busiest hour, and per-service performance.
- Priority requests may include a UTR for staff review. A submitted UTR does not verify payment.

## User Roles and Workflows

**Customer:** Create an account or log in, review live service queue information, join an available service, follow the token tracker, and cancel a waiting token if needed.

**Administrator:** Log in with the configured admin account, select a service, review its tokens, call the next eligible token, complete or skip a serving token, edit service availability/hours/duration, and set an appointment time for a waiting token.

**Public display:** Select a service board to see its serving token, counter, and upcoming token numbers. The public route does not return customer names or contact details.

## Application Screenshots

### Login Page
Account sign-in and registration form.

![Login Page](screenshots/login-page.png)

### Customer Dashboard
Service cards show location and live queue status before joining.

![Customer Dashboard](screenshots/customer-dashboard.png)

### Customer Token Tracking
Token status, position, estimated wait, arrival guidance, and progress.

![Customer Token Tracking](screenshots/customer-tokens.png)

### Admin Queue Control
Service selection, active queue management, and operating settings.

![Admin Queue Control](screenshots/admin-queue-control.png)

### Public Queue Display
Current serving token and upcoming queue for a selected service.

![Public Queue Display](screenshots/public-display.png)

### Admin Analytics
Daily queue totals and service-level performance.

![Admin Analytics](screenshots/admin-analytics.png)

## Technology Stack
- **Frontend:** React 18, Vite 6
- **Backend:** Node.js, Express 5
- **Database:** MongoDB with Mongoose 9
- **Authentication:** bcryptjs and JSON Web Tokens
- **Tests:** Node.js built-in test runner

## System Architecture

```mermaid
flowchart LR
  Browser[React frontend<br/>Vite] -->|HTTP /api requests<br/>JWT for protected routes| API[Express / Node.js API]
  API -->|Mongoose queries| DB[(MongoDB)]
```

In development, Vite proxies `/api` requests to the Express server on port 5000. The API reads its MongoDB connection string from `MONGO_URI`.

## Project Folder Structure

```text
vqueue-v2/
├── frontend/
│   ├── src/                  # React screens and API helper
│   ├── index.html
│   ├── vite.config.js        # /api development proxy
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── routes/           # Authentication, queue, admin routes
│   │   ├── app.js             # Express middleware and route mounting
│   │   ├── auth.js            # JWT signing and role middleware
│   │   ├── models.js          # Mongoose models
│   │   └── rules.js           # Services and pure business rules
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── screenshots/
└── README.md
```

## Prerequisites
- Node.js 20.19 or later and npm.
- A MongoDB deployment: a local MongoDB server or a MongoDB Atlas database.

## Installation and Setup

Open two PowerShell terminals from the repository root.

Install backend dependencies and create a private environment file:

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Edit `backend/.env` with your local MongoDB URI or Atlas connection URI and a unique JWT secret. For a local MongoDB instance, a typical URI is `mongodb://127.0.0.1:27017/vqueue`. In Atlas, create a database user, allow the development machine in the network access list, and copy the cluster connection URI into `MONGO_URI`. Keep credentials private and URL-encode special characters in the database password where required.

Install frontend dependencies in the second terminal:

```powershell
cd frontend
npm install
```

## Environment Variable Configuration

`backend/.env.example` is the source of truth for backend configuration:

| Variable | Purpose |
| --- | --- |
| `PORT` | Express listening port; defaults to `5000` in the server code. |
| `CLIENT_ORIGIN` | Allowed browser origin for CORS; example uses `http://localhost:5173`. |
| `MONGO_URI` | MongoDB connection URI. Required to start the backend. |
| `JWT_SECRET` | Secret used to sign and verify JWTs. Required to start the backend. |
| `ADMIN_EMAIL` | Optional initial administrator email. |
| `ADMIN_PASSWORD` | Optional initial administrator password; used to create the admin if that email is not already present. |
| `VQUEUE_TRAVEL_BUFFER_MINUTES` | Optional arrival recommendation buffer; defaults to 15 minutes and accepts integer values from 0 through 180. |

The root `.gitignore` excludes `.env` and other `.env.*` files, while allowing `.env.example`. Never commit real secrets or database credentials.

## Running the Application Locally

In the backend terminal:

```powershell
cd backend
npm run dev
```

In the frontend terminal:

```powershell
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The Vite proxy forwards `/api` to `http://localhost:5000`. The backend creates the configured admin account on startup only when both admin variables are set and that email does not already exist. Registration creates customer accounts.

## Testing

Run the backend tests:

```powershell
cd backend
npm test
```

The test command is `node --test tests/*.test.js`. The current suite contains 16 tests for registration/join rules, service lookup, time and arrival calculations. These are unit tests; database-dependent integration workflows are not covered by this suite.

Build the frontend for production:

```powershell
cd frontend
npm run build
```

## API Overview

All routes are mounted under `/api`. Customer routes require a valid user-role JWT; `/admin` routes require an administrator-role JWT. The public service catalog and display endpoints are unauthenticated.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a customer. |
| `POST` | `/api/auth/login` | Public | Authenticate and receive a JWT. |
| `GET` | `/api/services` | Public | List services and current queue summary. |
| `GET` | `/api/display/:serviceId` | Public | Read the serving token and upcoming numbers for a display. |
| `POST` | `/api/tokens` | Customer | Join a service queue. |
| `GET` | `/api/tokens/mine` | Customer | List the signed-in customer’s tokens for today. |
| `PATCH` | `/api/tokens/:id/cancel` | Token owner | Cancel a waiting token. |
| `GET` | `/api/admin/queue/:serviceId` | Admin | List service tokens and statuses for today. |
| `GET` | `/api/admin/services` | Admin | List services and persisted settings. |
| `PATCH` | `/api/admin/services/:serviceId` | Admin | Update open state, duration, and operating hours. |
| `POST` | `/api/admin/queue/:serviceId/next` | Admin | Call the next waiting token if no token is currently serving. |
| `PATCH` | `/api/admin/tokens/:id/status` | Admin | Complete or skip the serving token. |
| `PATCH` | `/api/admin/tokens/:id/schedule` | Admin | Set an appointment time for a waiting token within service hours. |
| `GET` | `/api/admin/reports` | Admin | Read daily queue analytics. |

## Security and Validation
- Passwords are hashed using bcryptjs before they are stored.
- JWTs expire after one day; protected routes verify the token and role.
- Customer token reads are scoped to the authenticated user, and cancellation checks token ownership and waiting status.
- Registration, queue join, appointment dates, service settings, and token status transitions have backend validation.
- Express limits JSON request bodies to 10 KB and returns generic messages for internal server errors.
- Browser sessions are stored in localStorage. Production deployments should use HTTPS and take appropriate precautions for browser sessions.

## Known Limitations
- Live updates use five-second polling rather than WebSockets or push notifications.
- Service identifiers, names, locations, and capacity are defined in code; the admin interface edits availability, duration, and hours, not the catalog itself.
- Appointment support consists of setting an appointment time on an existing waiting token. There is no separate appointment request, approval, or rejection workflow.
- Priority requests collect a UTR for staff review; there is no payment verification integration.
- Arrival and waiting-time values are estimates, not guaranteed times.
- Database-dependent API integration tests and production deployment verification are not included here. No live demo URL is claimed.
- API rate limiting is not configured.

## AI-Assisted Development – Code0

Code0 was used for repository workflow guidance, debugging a local backend port/project-copy issue, and backend unit-test coverage work. The activities below are based on the project’s [`CODE0_DEVELOPMENT_LOG.md`](CODE0_DEVELOPMENT_LOG.md); the log does not claim Code0 implemented application features.

## Specific Code0 Development Activities

1. **Repository understanding:** Code0 help and playbooks explained the available repository exploration, debugging, testing, and review workflows. No project files or application behavior changed as a result.
2. **Backend port and project-copy debugging:** Code0 helped identify multiple local VQueue copies and an older backend process using port 5000. The developer independently inspected the Node processes, stopped the old process, and started the backend from this repository’s `backend` directory.
3. **Backend test-coverage analysis and implementation:** Code0 helped identify pure business rules suitable for tests. It added `backend/tests/joinLogic.test.js` with 12 tests and no application-source changes. Database-dependent scenarios were identified as needing an integration-test setup.
4. **Backend test-suite verification:** Code0 helped diagnose a test fixture failure. The developer independently reran the backend suite; the recorded result was 16 passed, 0 failed, and 0 skipped.

## Future Improvements
- Add MongoDB-backed integration tests for registration, duplicate queue joins, token transitions, and admin authorization.
- Add a separate appointment request workflow if the service needs approval and rejection.
- Configure API rate limiting and production deployment monitoring.
- Move service catalog details and capacity into administrator-managed database settings.
