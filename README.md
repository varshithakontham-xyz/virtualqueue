<<<<<<< HEAD
# VQueue (MERN)
A virtual queue for public offices and service centres: join remotely instead of standing in line. A MERN rebuild of my earlier Next.js project.

## Features
- Register and log in (bcrypt password hashing, JWT)
- Join queues, track position and estimated time, cancel
- Priority tokens with a payment UTR for staff to check
- Staff: call next, set appointment times, today and 7-day reports
- Public display board

## Tech stack
MongoDB (Mongoose 9), Express 5, React 18 (Vite), Node.js 20.19+

## Architecture
React -> Express routes (`server/src/routes`) -> Mongoose -> MongoDB

## Setup and run
1. `cd server && npm install`, copy `.env.example` to `.env` and fill it in, then `npm run dev`
2. In a second terminal: `cd client && npm install && npm run dev`
3. Open http://localhost:5173. Staff log in with ADMIN_EMAIL and ADMIN_PASSWORD.

## Testing
`cd server && npm test` covers validation and time logic. Also test the screens by hand.

## Known limitations
- UTR is not verified with any payment provider
- Login token is kept in localStorage
- No email or SMS notifications, no rate limiting
- Polling, not WebSockets
- Changing ADMIN_PASSWORD does not update an existing admin

## Screenshots
Add customer form, ticket and staff view here.

## AI development experience
Code0 tasks (fill in only what you actually did):
| Task | How Code0 helped | What I verified | Outcome |
|---|---|---|---|
| | | | |
=======
# virtualqueue
>>>>>>> f3323b6ef65772eefdaba96ca1ef850759621f98
