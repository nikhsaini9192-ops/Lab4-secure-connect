# Lab 4 - Secure Connect and Communication Platform (Web Dev III)

Node.js + Express backend with JWT auth, bcrypt hashing, RBAC, a protected Notes API,
real-time chat (Socket.IO) and event-driven logging (EventEmitter). MongoDB for storage.

## Setup
1. Install and start MongoDB locally (or use a free MongoDB Atlas URI).
2. `npm install`
3. Copy `.env.example` to `.env` and set `JWT_SECRET` (and `MONGO_URI` if not local).
4. `npm start` -> http://localhost:5000

## API
| Method | Route | Access | Notes |
|---|---|---|---|
| POST | /api/auth/signup | public | body: username, email, password -> 201 |
| POST | /api/auth/login | public | sets httpOnly `token` cookie, also returns token |
| POST | /api/auth/logout | public | clears cookie |
| GET | /api/auth/me | token | current user |
| GET/POST | /api/notes | token | list own notes / create |
| GET/PUT/DELETE | /api/notes/:id | token | owner only (admin: any) |
| GET | /api/admin/users | admin | RBAC |
| PATCH | /api/admin/users/:id/role | admin | body: role |

No token -> 403 `{"message":"No token provided"}`. Bad/expired token -> 401.
Token is accepted from the `token` cookie or `Authorization: Bearer <token>`.

## Real-time chat
Open http://localhost:5000, log in, and chat. Socket events: `chatMessage`, `joinRoom`, `typing`.
Sockets require a valid JWT; users join room `general` automatically.

## Admin user
Sign up with the email set in `ADMIN_EMAIL` to get the `admin` role.

## Structure
config/ models/ middleware/ routes/ sockets/ events/ utils/ public/ server.js
