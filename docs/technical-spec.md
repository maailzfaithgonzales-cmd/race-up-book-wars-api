# Technical specification: Race up: Book Wars API

Version 1.0.0, SE1 final build. Developer: Ma. Ailz Faith B. Gonzales (maailzfaithgonzales-cmd), BSCS 3-2. Group: Team 9.

## 1. Purpose and scope

Race up: Book Wars is a tournament quiz game for the SorSU Bulan Campus library. Players answer questions from a question set, earn shelf position points for correct answers, and compete to reach the highest shelf before the overall timer runs out. A host creates a game session, players join with a six-digit code, and the host starts and ends the game. The Library Game Hub reads finished game results through GET /results with an X-Hub-Key.

SE1 covers the backend API: accounts, login, question banks, game sessions, gameplay (answering, leaderboard), and results reporting. SE2 will add the frontend (web or mobile app) that calls this API.

## 2. Architecture

![Architecture](diagrams/architecture.png)

The path of one request: the client sends an HTTP request to Express. Middleware (CORS, helmet, morgan, JSON parsing) runs first. The router matches the URL to a route file. The route applies guards (requireUser), validators (express-validator), and then calls the controller. The controller reads matchedData, calls exactly one service function, and sends the response. The service contains business rules and throws AppError helpers. The repository performs the Sequelize query. Express 5 passes thrown errors to the central error handler, which sends a consistent `{ error: { code, message } }` JSON response.

| Layer | Folder | Responsibility | Never |
|---|---|---|---|
| Routes | `src/routes` | Maps URLs to guards, validators, controllers | contain logic |
| Validators | `src/validators` | Validate request input from the data dictionary | ask the database |
| Controllers | `src/controllers` | Read matchedData, call one service, send toJson | hold game rules |
| Services | `src/services` | Business rules: who may, when, what if | touch req or res |
| Repositories | `src/repositories` | Sequelize queries for one table | contain if/decide/throw |
| Models | `src/models` | Describe tables to Sequelize | do anything else |

## 3. Data

11 tables in the PostgreSQL database. See `docs/data-dictionary.md` for column-by-column descriptions.

![ERD](diagrams/erd.png)

Database rules enforced by UNIQUE, CHECK, and foreign key constraints:
- `uq_one_seat` on players(session_id, user_id) — one seat per account per game → handled in constraint-map.js
- `uq_player_nickname` on players(session_id, nickname) → NICKNAME_TAKEN 409
- `uq_one_answer_per_player_question` on answers(player_id, question_id) → ALREADY_ANSWERED 409
- `uq_one_progress_per_player_question` on player_question_progress(player_id, question_id) — one progress row per player-question
- `ck_sessions_status_valid` — status is WAITING, PLAYING, or ENDED
- `ck_players_shelf_not_negative` — shelf_position cannot be negative
- `ck_exp_amount_positive` — EXP awarded must be positive

## 4. Security

| Concern | Decision |
|---|---|
| Passwords | Bcrypt hash (cost 10) stored in users.password_hash, never returned in responses (defaultScope excludes it). |
| Login and tokens | JWT signed with JWT_SECRET, expires in 1 hour. Sent as Authorization: Bearer <token>. Wrong password and unknown school ID give the same 401 INVALID_CREDENTIALS. |
| Roles | PLAYER (default for new accounts), HOST, ADMIN. Admin can list accounts and change roles. requireUser guards run before validation. |
| Input | Every field validated with express-validator from the data dictionary. Error format is { error: { code, message } }. No raw SQL errors reach the client. |
| Your game's trust boundary | The server decides time and score. The client sends only question_id and choice_id. elapsedMs is measured server-side from question_started_at. |
| Browsers (CORS) | CORS allow-list from CORS_ORIGINS environment variable. Helmet security headers. Trust proxy enabled for Render. |
| The Hub | GET /results requires X-Hub-Key header. Missing key returns 401 HUB_KEY_REQUIRED. |

## 5. Quality

26 Jest tests across 6 test suites (unit + HTTP/supertest). Line coverage 75.6% (above the 60% requirement). Postman collection with 115 requests and 164 tests, all passing. The automatic check (`npm run check`) passes lines A through M.

## 6. Deployment

Deployed on Render as a web service with a free PostgreSQL database. Start command: `sequelize-cli db:migrate && node scripts/create-admin.js && node src/server.js`. The first admin is created from ADMIN_SCHOOL_ID and ADMIN_PASSWORD environment variables. No seed data is loaded on the server. The free plan sleeps after 15 minutes without requests and the database expires 30 days after creation.

## 7. Decisions and their reasons

| Decision | Reason | Alternative not taken |
|---|---|---|
| 1 shelf = 1 point scoring | Simple and easy for players to understand. Each correct answer adds exactly 1 to shelf_position. | Time-based decay formula (base * (1 - elapsed / (2 * limit))) was considered but rejected as too complex for players to understand. |
| Two ways to win (all correct before timer, or highest shelf when timer expires) | Gives players two paths to victory: speed or endurance. | Only one win condition would make the game less interesting. |
| Shelf position as score | The game's theme is climbing shelves, so the score is literally the shelf position. | A separate score column would duplicate shelf_position. |
| answers table has UNIQUE (player_id, question_id) | Database-level guard prevents duplicate answers even if two requests arrive simultaneously. | Relying only on a service-level findOne check would fail under concurrent requests. |
