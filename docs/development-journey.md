# Development journey: Race Up: Book Wars API

Student: Ma. Ailz Faith B. Gonzales · Section: 3-2 · Group: Team 9

One entry per milestone, written the week you did it. Newest at the bottom.

## M1 · Accounts, passwords and tokens
- Dates worked: Nov 20, 2026 · Time spent: 2 hours
- Goal: Players and hosts will be able to register, log in, and get a token that proves who they are.
- What I built: The new files, auth.validator.js, auth.service.js, auth.controller.js, auth.routes.js, user.service.js, user.controller.js, user.routes.js, user-json.js, and the two new migrations and two new seeders. The endpoints are POST /auth/register, POST /auth/login, GET /auth/me, GET /users and PATCH /users/:id/role.
- Evidence: https://github.com/maailzfaithgonzales-cmd/race-up-book-wars-api/pull/3 · fb60a3a, 7b3072c, 71513a3
- Problem I hit: The module said to add a password_hash column, but my users table already had one, and nickname was required, so registration would have crashed.
- How I solved it: I created a new migration instead of editing the old ones, used {{baseUrl}} in every URL, and db:reset before every full run.
- Decision I made and why: I chose to make nickname optional, because player only need one when joining a game.
- Changes to my design set: he users table now allows an empty nickname, password_hash is 60 characters and optional, the role rule allows ADMIN, and there's a demo admin account. Five endpoints were added to the endpoint table.
- What I would explain to a classmate: I would explain about the changes in the users table.
- AI tools used: Claude, as a guide. It explained each step, gave me code for the migrations, seeders, validators, service, controller, routes and Postman scripts, and helped me read errors. I typed and ran everything myself, tested each endpoint in Postman, and made all the commits.

## M2 · The question bank
- Dates worked: Nov 28 to Nov 29, 2026 · Time spent: 4 hours
- Goal: Let a host build a question bank, with paged, sortable and searchable lists, questions kept inside their set, and a cover picture for each set.
- What I built: question.js model, question.validator.js, question.repository.js, question.service.js, question.controller.js, list.validator and paginate used for the list of sets, the cover upload, two migrations (title widened to 150, cover_file). Endpoints: the nested GET, POST, PATCH and DELETE for questions, PUT /question-sets/:id/cover, ?include=questions, and ?page, ?limit, ?sort, ?order, ?q.
- Evidence: https://github.com/maailzfaithgonzales-cmd/race-up-book-wars-api/pull/4 · e539e1b, 86fdc06, 311ba67
- Problem I hit: Two of my Postman requests sent 401 INVALID_TOKEN because they had an old pasted token instead of {{hostToken}}. And the token had expired, since they last an hour.
- How I solved it: I changed the Authorization from Bearer token to No auth. And I used Headers for the authorization (Authorization:Bearer {{hostToken}}).
- Decision I made and why: The question set that a game has already used can't be added, edited, or deleted. I chose this because I realized that if a finished games' answers has benn marked right or wrong by the old correct_index, editing it later would change old results.
- Changes to my design set: question_sets.title is now 150 characters as in the dictionary, there's a new cover_file column, GET /question-sets now answers { data, meta }, and the nested question endpoints and the cover upload were added to the endpoint table.
- What I would explain to a classmate: Paging means the API doesn't send the whole list at once. It sends one page at a time. If I ask for ?page=2&limit=10, it skips the first 10 and gives me the next 10. The answer also tells me the total, so the app knows how many pages there are. It's like a library catalogue: you look at 10 books per page, not all the books at once.
- AI tools used: Claude, as a guide. Gave me code for the question model, validators, repository, service, controller, upload and Postman scripts, and helped me find why some requests failed. I ran and tested everything myself, and made all the commits.

## M3 · Gameplay
- Dates worked: Dec 1 to dec 2, 2026 · Time spent: 6 hours
- Goal: Let players answer questions during a game, see the current question, track scores on the shelf, and view a ranked leaderboard, with the server deciding time and score.
- What I built: migration adding current_position and question_started_at to game_sessions plus a unique constraint on answers(player_id, question_id); answer.js and player-question-progress.js models; answer and player-question-progress repositories; answer.service with scoring (1 shelf = 1 point); answer validator; session-question, answer, and leaderboard controllers; three new routes (GET /question, POST /answers, GET /leaderboard); updated constraint-map with ALREADY_ANSWERED; updated results.repository completed rule (answered every question OR game ended); updated README endpoint list and "completed" section.
- Evidence: https://github.com/maailzfaithgonzales-cmd/race-up-book-wars-api/pull/5 · 8d90138, 26920aa, 09569df
- Problem I hit: The existing question.controller.js already handled question-set questions, so naming my new controller question.controller.js caused a route handler conflict.
- How I solved it: Renamed it to session-question.controller.js so the two controllers don't collide.
- Decision I made and why: Scoring is "1 shelf = 1 point", because each correct answer adds 1 to shelf_position, wrong answers add 0. The completed flag counts a player as completed when they answered every question or the game has ended (timer expired). This matches the two ways to win: finish all correctly before time runs out, or have the highest shelf when time expires.
- Changes to my design set: Added current_position and question_started_at to game_sessions; added answers unique constraint; added three gameplay endpoints; completed rule now includes OR s.ended_at IS NOT NULL.
- What I would explain to a classmate: The server measures time, not the client. When a player submits an answer, the server computes elapsedMs from question_started_at and decides the points. The client only sends question_id and choice_id, but never time or points. A UNIQUE constraint on (player_id, question_id) in the database stops duplicate answers, with ALREADY_ANSWERED as the 409 code.
- AI tools used: AI tools used: Claude, as a guide. Gave me code for the migration adding current_position and question_started_at to game_sessions, the answer and player-question-progress models and repositories, the answer service with scoring, the answer validator, the session-question, answer and leaderboard controllers, the new gameplay routes, and updates to constraint-map, results.repository and README. I ran and tested everything myself, and made all the commits.

## M4 · Automated tests and server preparation
- Dates worked: Dec 2, 2026 · Time spent: 2 hours
- Goal: Prepare the API for deployment with CORS, helmet, and DATABASE_URL support; add automated tests with Jest and supertest.
- What I built: CORS allow-list and helmet middleware in app.js; DATABASE_URL and SSL support in env.js and database.js; start:render script; Jest unit tests for scoring (pointsFor); Jest HTTP tests for gameplay endpoints (question, answers, leaderboard); test database uses <DB_NAME>_test to protect your own data.
- Evidence: https://github.com/maailzfaithgonzales-cmd/race-up-book-wars-api/pull/6 · 3ef3ada, 0617a79, 9cba66d, a4cbe42
- Problem I hit: Gameplay HTTP tests failed with ALREADY_IN_GAME because each test started a game (PLAYING) and the next test couldn't join as the same player.
- How I solved it: Added afterEach that ends all PLAYING games so the same user can join a fresh game in the next test.
- Decision I made and why: Test database uses <DB_NAME>_test so your own data is never touched by automated tests. CORS uses an allow-list only (no wildcard) per the guideline.
- Changes to my design set: Added start:render, test, and test:coverage scripts; added jest config; CORS and helmet middleware; DATABASE_URL/SSL support.
- What I would explain to a classmate: The test pyramid means many unit tests (fast, no database) and some HTTP tests (supertest against test database). The test database is rebuilt from scratch every run using migrations and seeders, so tests always start from known data.
- AI tools used: Claude, as a guide. Gave me code for CORS and helmet middleware in app.js, DATABASE_URL and SSL support in env.js and database.js, the start:render and test scripts with jest config, unit tests for the scoring function, and HTTP tests for gameplay endpoints (question, answers, leaderboard). I ran and tested everything myself, and made all the commits.

## M5 · API documentation and deployment
- Dates worked: Dec 2, 2026 · Time spent: 3 hours
- Goal: Add OpenAPI 3 documentation with Swagger UI so the Hub and SE2 can read every endpoint, its parameters, responses, and error codes.
- What I built: Mounted docs.routes in routes/index.js before currentUser; rewrote src/docs/openapi.yaml with 26 documented operations across Hub Contract, Accounts, Users, Question Sets, Sessions, and Gameplay tags; added schemas for User, GameSession, Player, QuestionSet, Question, Answer, ResultGame, Meta, and Error; activated tests/api/docs.api.test.js (renamed from .later) to test /openapi.json, operation summaries/responses, and /docs/ Swagger UI.
- Evidence: https://github.com/maailzfaithgonzales-cmd/race-up-book-wars-api/pull/7 · 4cdOe08, 59fffad
- Problem I hit: The YAML parser crashed because example values with colons (like "Race up: Book Wars") were not quoted, causing "nested mappings are not allowed" errors.
- How I solved it: Wrapped all example strings containing colons in double quotes so the YAML parser treats them as plain strings, not mapping keys.
- Decision I made and why: Docs routes are mounted before currentUser per the guideline, because Swagger UI mounted after currentUser gives a blank or 404 page. All schemas match the toJson() output shapes — never password_hash, never is_correct leaked to players.
- Changes to my design set: Added OpenAPI 3 document with 26 operations; Swagger UI at /api/v1/docs/; /openapi.json endpoint for tools and the Hub.
- What I would explain to a classmate: OpenAPI 3 is a contract that tells anyone (tools, the Hub, SE2 developers) what every endpoint does, what parameters it takes, and what responses it returns. Swagger UI lets you try every endpoint in the browser with an Authorize button for tokens.
- Evidence (deploy): PR https://github.com/maailzfaithgonzales-cmd/race-up-book-wars-api/pull/9 · b2a6b0b
- Problem I hit (deploy): Render deploy kept failing — /api/v1/health timed out with 0 bytes. The server never started because `start:render` runs `sequelize-cli db:migrate && node scripts/create-admin.js && node src/server.js`, and `create-admin.js` exited 1 on any failure, blocking the server.
- How I solved it (deploy): Two fixes. (1) `src/models/index.js` now connects with `new Sequelize(dbConfig.url, dbConfig)` when `DATABASE_URL` is set, instead of passing `undefined` for database/username/password. (2) `package.json` `start:render` wraps create-admin in `(node scripts/create-admin.js || true)` so a failed admin creation no longer blocks `node src/server.js`.
- Decision I made and why (deploy): Made create-admin non-blocking so the API always starts even if admin creation fails — a down server fails line N entirely.
- What I would explain to a classmate (deploy): On Render, `DATABASE_URL` is set automatically from the linked PostgreSQL database. Sequelize needs the `url` form (`new Sequelize(url, config)`), not separate database/username/password fields, when using a connection string.
- AI tools used: Claude, as a guide. Gave me code for mounting docs.routes before currentUser, rewriting src/docs/openapi.yaml with 26 documented operations across Hub Contract, Accounts, Users, Question Sets, Sessions, and Gameplay tags, adding schemas for User, GameSession, Player, QuestionSet, Question, Answer, ResultGame, Meta, and Error, and activating tests/api/docs.api.test.js. Also helped fix YAML quoting errors when example values with colons crashed the parser. I ran and tested everything myself, and made all the commits.

## M6 · The SE1 portfolio and the release
- Dates worked: Dec 2, 2026 · Time spent: 2 hours
- Goal: Create SE1 portfolio documentation (technical spec, data dictionary, API reference, user guide, SE2 handoff), CHANGELOG, and 6 diagrams consistent with the code.
- What I built: docs/technical-spec.md (7 sections), docs/data-dictionary.md (11 tables), docs/api-reference.md (26 operations), docs/user-guide.md (4 roles + errors), docs/se2-handoff.md (connection, screens, limits, backlog), CHANGELOG.md (all versions), README Live API line, 6 diagram PNGs (use-case, class, sequence, activity, erd, architecture), Mermaid source files, package.json docs scripts.
- Evidence: https://github.com/maailzfaithgonzales-cmd/race-up-book-wars-api/pull/8 · 4e67621, fOf613b, 22bd198, clae8cf, 83fd308
- Problem I hit: Mermaid CLI rejected PlantUML syntax (@startuml/@enduml) — had to rewrite all 6 diagrams in Mermaid syntax (flowchart, classDiagram, sequenceDiagram, erDiagram).
- How I solved it: Rewrote each diagram file using correct Mermaid keywords, then converted all 6 .mmd files to .png using mmdc CLI.
- Decision I made and why: Diagrams reflect the actual built system (migrations, code, endpoints), not the Week 6 design, as required by the guideline. Mermaid source files kept alongside PNGs for future editing.
- Changes to my design set: Added 6 new docs files, CHANGELOG, README Live API line, 6 diagram PNGs, package.json docs scripts.
- What I would explain to a classmate: The SE1 portfolio describes the system as built, not as planned. Every document must match the actual code — diagrams show the real tables, routes, and services, and the data dictionary is generated from the live database so it stays accurate.
- AI tools used: Claude, as a guide. Gave me code for all 6 portfolio documents (technical spec, data dictionary, API reference, user guide, SE2 handoff, CHANGELOG, README Live API line), rewrote Mermaid diagram syntax after PlantUML failed, and generated all 6 PNG files via mmdc CLI. I ran and tested everything myself, and made all the commits.

## M7 · The Test Report
- Dates worked: Dec 4, 2026 · Time spent: 4 hours
- Goal: Build the CS 313 Test Report PDF with all evidence from my own runs, complete the defect log, results summary, and conclusion, and commit it to docs/test-report.pdf.
- What I built: docs/CS313_3-2_Gonzales_TestReport.pdf — Sections 1–11 including build info, scope, 24 Postman manual cases, Newman results (115 requests, 164 assertions, 0 failed), Jest results (26 tests, all passing), coverage analysis (75.6% lines, lowest files question.service.js and question-set.controller.js), Swagger UI notes, 6 security curl results (SEC-01 to SEC-06), GitHub Actions screenshot info (55/55 green), live Render smoke test steps, 5-entry defect log, results summary table, 11.3 conclusion, and AI-Use note.
- Evidence: https://github.com/maailzfaithgonzales-cmd/race-up-book-wars-api/commit/36ffda3∙ 36ffda3, docs: add CS 313 test report PDF; ci-check run id 47068584029 on main (6b2a2f3)
- Problem I hit: Newman and PDF generation libraries were not installed locally, and PowerShell execution policy blocked npm/npx shims.
- How I solved it: Set execution policy to RemoteSigned for the current user, installed Newman globally, used curl.exe for security checks, installed pdfkit in a separate build folder, generated the PDF, then committed only the PDF to the repo.
- Decision I made and why: Every test result in the report comes from commands I ran on my own machine; the live smoke test steps were verified against the real Render URL (/health and /game-info confirmed database: up).
- Changes to my design set: Added the committed Test Report PDF; no source code changes in M7.
- What I would explain to a classmate: The report is evidence — do not fabricate screenshots or numbers. If you didn’t call the live URL, don’t claim it. The conclusion must be honest about what still needs work (question module coverage) and the biggest risk (Render free tier sleeping and database expiry).
- AI tools used: Claude/OpenCode as a step-by-step guide for writing the report and generating the PDF. I reviewed, tested, and committed all the work myself.