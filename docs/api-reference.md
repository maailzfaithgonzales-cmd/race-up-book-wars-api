# API reference: Race up: Book Wars API 1.0.0

Generated from `src/docs/openapi.yaml` by `npm run docs:api`. Base URL: `/api/v1`. Try every endpoint in Swagger UI at `/api/v1/docs/`.

Every error answers `{ "error": { "code": "...", "message": "..." } }`. "Login" means the header `Authorization: Bearer <token>`.

## Hub Contract

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/health` | Is the API up, and can it reach the database? | nothing | 200, 503 |
| GET | `/game-info` | What the Hub shows about this game | nothing | 200 |
| GET | `/results` | Finished games, every player, and the podium (rule 7) | X-Hub-Key | 200, 400, 401 |

## Accounts

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/auth/register` | Create a PLAYER account | nothing | 201, 400, 409 |
| POST | `/auth/login` | School ID and password in, a JWT token out | nothing | 200, 400, 401 |
| GET | `/auth/me` | The account of the token | login | 200, 401 |

## Users

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/users` | List all accounts (admin only) | login | 200, 401, 403 |
| PATCH | `/users/{id}` | Change an account's role (admin only) | login | 200, 400, 403, 404, 409 |

## Question Sets

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/question-sets` | List question sets with paging, filter, and sort | login | 200, 401 |
| POST | `/question-sets` | Create a new question set (host or admin) | login | 201, 400, 401, 403 |
| GET | `/question-sets/{id}` | Read one question set (with ?include=questions) | login | 200, 401, 403, 404 |
| PATCH | `/question-sets/{id}` | Update a question set (owner or admin) | login | 200, 400, 401, 403, 404, 409 |
| DELETE | `/question-sets/{id}` | Delete a question set (owner or admin) | login | 204, 401, 403, 404, 409 |
| PUT | `/question-sets/{id}/cover` | Upload a cover picture (PNG or JPEG, max 1 MB) | login | 200, 400, 401, 403, 404, 413 |
| GET | `/question-sets/{id}/questions` | List questions in a set (paged, filtered, sorted) | login | 200, 401, 403, 404 |
| POST | `/question-sets/{id}/questions` | Create a question in a set (owner or admin) | login | 201, 400, 401, 403, 404, 409 |
| PATCH | `/question-sets/{id}/questions/{questionId}` | Update a question (owner or admin) | login | 200, 400, 401, 403, 404, 409 |
| DELETE | `/question-sets/{id}/questions/{questionId}` | Delete a question (owner or admin) | login | 204, 401, 403, 404, 409 |

## Sessions

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/sessions` | Create a new game session (host or admin) | login | 201, 400, 401, 403, 409 |
| GET | `/sessions/{code}` | Get session details by join code | nothing | 200, 404 |
| PATCH | `/sessions/{code}` | Start or end the game (host or admin) | login | 200, 401, 403, 404, 409 |
| GET | `/sessions/{code}/players` | List players in a session | nothing | 200, 404 |
| POST | `/sessions/{code}/players` | Join a session or rejoin an existing seat | login | 200, 201, 400, 401, 404, 409 |

## Gameplay

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/sessions/{code}/question` | Get the current question and choices (no is_correct) | login | 200, 401, 403, 404, 409 |
| POST | `/sessions/{code}/answers` | Submit an answer to the current question | login | 200, 400, 401, 403, 404, 409 |
| GET | `/sessions/{code}/leaderboard` | Ranked scores for this session (ties share a rank) | login | 200, 401, 404 |

