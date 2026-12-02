# User guide: Race up: Book Wars API

How each kind of user works with the API. Base URL: https://your-app.onrender.com/api/v1 (live) or http://localhost:3001/api/v1 (local). Every endpoint can be tried in Swagger UI at `/docs/`.

## Players

1. Create an account: POST /auth/register with school_id, full_name, email, and password. Every new account is a PLAYER.
2. Log in and keep the token: POST /auth/login with school_id and password. Save the token and send it as `Authorization: Bearer <token>` on every protected request.
3. Join a game: POST /sessions/:code/players with your nickname. If you already have a seat, you get it back with `rejoined: true`.
4. Play the game: While the game is PLAYING, GET /sessions/:code/question to see the current question and choices. POST /sessions/:code/answers with question_id and choice_id to answer. The server decides your score (1 shelf = 1 point per correct answer).
5. Check the leaderboard: GET /sessions/:code/leaderboard?limit=10 shows ranked scores. Ties share a rank.

A player counts as having completed a game when they have answered every question in the question set, or when the game has ended (the overall timer ran out).

## Hosts

1. Prepare the content: POST /question-sets to create a question set, then POST /question-sets/:id/questions to add questions.
2. Start a game: POST /sessions with your set_id. Give players the six-digit join code. PATCH /sessions/:code with status: PLAYING to begin.
3. Run the game to the end: While PLAYING, players answer questions. When time is up or all questions are answered, PATCH /sessions/:code with status: ENDED.

## Admins

Manage accounts and roles: GET /users lists all accounts. PATCH /users/:id/role changes an account's role (PLAYER, HOST, or ADMIN). The first admin on a new server is created from ADMIN_SCHOOL_ID and ADMIN_PASSWORD environment variables.

## The Library Game Hub

GET /results with the X-Hub-Key header returns all finished games. Add ?since= to get only games that ended after a certain date. Each game lists its players with school_id, nickname, score, completed flag, and rank, plus a podium of the top 3.

## When something goes wrong

Every error answers `{ "error": { "code": "...", "message": "..." } }`. Common codes:
- 401 AUTH_REQUIRED: no token or invalid token
- 401 INVALID_CREDENTIALS: wrong password or unknown school ID
- 403 FORBIDDEN: your role may not do this
- 403 NOT_SEATED: you are not seated in this game
- 404 NOT_FOUND: the resource does not exist
- 400 VALIDATION_FAILED: your input is malformed
- 409 ALREADY_ANSWERED: you already answered this question
- 409 NOT_NEXT_QUESTION: that question is not the current one
- 409 GAME_NOT_RUNNING: the game is not PLAYING
- 409 SESSION_FULL: the game has no room left
- 409 NICKNAME_TAKEN: that nickname is already used in this game
