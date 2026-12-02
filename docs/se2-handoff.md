# SE2 handoff: building the Race up: Book Wars frontend

## Connection

| Item | Value |
|---|---|
| Base URL (production) | https://your-app.onrender.com/api/v1 |
| Base URL (local) | http://localhost:3001/api/v1 |
| Contract | Hub Contract v1.3; Swagger UI at `/docs/`, `src/docs/openapi.yaml` |
| CORS | Add your frontend origin to CORS_ORIGINS environment variable |
| Login | POST /auth/login returns a JWT token. Send it as `Authorization: Bearer <token>` on every protected request. On 401, show the login screen again. |
| First request | The free Render server sleeps after 15 minutes without requests. The first request may take about a minute to wake up. |

## Screens and the endpoints they use

| Screen | Endpoints |
|---|---|
| Login screen | POST /auth/login |
| Register screen | POST /auth/register |
| Host dashboard | GET /question-sets, POST /question-sets, GET /sessions, POST /sessions |
| Question set editor | GET /question-sets/:id, POST /question-sets/:id/questions, PUT /question-sets/:id/cover |
| Game lobby | GET /sessions/:code, POST /sessions/:code/players, GET /sessions/:code/players |
| Game screen (player) | GET /sessions/:code/question, POST /sessions/:code/answers |
| Game screen (host) | PATCH /sessions/:code (start/end), GET /sessions/:code/leaderboard |
| Leaderboard screen | GET /sessions/:code/leaderboard?limit=10 |
| Results hub | GET /results?since= (with X-Hub-Key header) |

## Known limits and the SE2 backlog

1. Free Render plan sleeps after 15 minutes without requests; first request is slow.
2. Free PostgreSQL database expires 30 days after creation; must be recreated before the deadline.
3. No persistent disk on Render; uploaded cover pictures vanish on restart.
4. No password reset flow; users must contact an admin to reset credentials.
5. Only one correct choice per question; no partial credit.
6. Backlog: add password reset, add question categories/tags, add player profiles with match history, add real-time game updates via WebSockets.
