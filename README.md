# VQueue — Smart Queue Management System

VQueue lets customers join a service queue remotely, monitor their token, and arrive when staff calls them. Staff manage the live queue, and a public board shows token numbers without customer details.

## Features
- Customer registration and login with bcrypt password hashing and JWT roles.
- Service queue summaries, remote token joining, duplicate active-token prevention, position and estimated wait, and cancellation.
- Live token progress and approximate arrival guidance with a configurable travel buffer (`VQUEUE_TRAVEL_BUFFER_MINUTES`, default 15).
- Staff queue history, next-token calling, completion and skip actions, appointment scheduling, and usage reports.
- Today’s analytics use recorded queue entries and staff serving/completion timestamps.
- Public display with current and upcoming tokens; the display refreshes every five seconds.
- Priority requests can include a UTR for staff review. A UTR is not payment verification.

## Architecture
React 18 with Vite calls an Express 5 API. Express routes use Mongoose 9 models and MongoDB. The API is in `backend/src`; the interface is in `frontend/src`.

## Setup and run
Requirements: Node.js 20.19+ and MongoDB.

1. In `backend`, install dependencies and copy `.env.example` to `.env`.
2. Set `MONGO_URI`, a long random `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `backend/.env`.
3. Start the API: `cd backend; npm install; npm run dev`
4. In another terminal, start the frontend: `cd frontend; npm install; npm run dev`
5. Open http://localhost:5173. The configured admin account is created on first startup when it does not already exist.

## Testing
Run backend validation and queue-rule tests with `cd backend; npm test`. Run a production frontend build with `cd frontend; npm run build`.

## Known limitations
- Services and their open/capacity settings are currently defined in code, not editable in the staff screen.
- Priority eligibility relies on staff reviewing a submitted UTR; there is no payment provider integration.
- Updates use five-second polling, with no push notifications, email, or SMS.
- JWTs are stored in browser localStorage; use HTTPS and protect the browser session in production.
- There is no API rate limiting.

## Screenshots
Screenshots are not included yet. Add customer dashboard, staff queue, and public display screenshots here when available.

## AI-Assisted Development – Code0

Code0 supported repository understanding, local debugging, and backend test coverage in this project. I used it to review repository workflows, investigate a backend port/project-copy issue, and identify and add meaningful pure-logic test coverage.

Confirmed activities:
- **Repository understanding:** Code0 help/playbooks explained the available exploration, debugging, testing, and review workflows. No project files were changed during this lookup.
- **Backend port and project-copy debugging:** Code0 helped identify multiple local VQueue copies and an older backend process using port 5000. I independently inspected the Node processes, stopped the old backend, and started the correct server from `C:\Projects\vqueue-v2\backend`; the correct backend was then available for further testing.
- **Backend test-coverage analysis and implementation:** Code0 helped inspect the backend test setup and rules, then added 12 pure-logic tests in `backend/tests/joinLogic.test.js` without changing application code or frontend files.
- **Backend test-suite verification:** I independently reran `npm test` from `C:\Projects\vqueue-v2\backend`; the Node test runner reported 16 passed, 0 failed, and 0 skipped.

See [CODE0_DEVELOPMENT_LOG.md](CODE0_DEVELOPMENT_LOG.md) for the complete development log.
