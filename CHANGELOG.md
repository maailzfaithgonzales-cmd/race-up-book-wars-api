# Changelog

All notable changes, newest first.

## [1.0.0] (Week 16): SE1 final release
- Complete backend API for Race up: Book Wars
- Accounts: register, login, JWT tokens, role-based access
- Question bank: create sets and questions, paging, search, cover upload
- Gameplay: create sessions, join/rejoin, start/end, answer questions, leaderboard
- Results: /results endpoint for Library Game Hub with Hub key
- Documentation: OpenAPI 3, Swagger UI at /docs/, data dictionary, user guide
- Tests: 26 Jest tests, 75.6% line coverage
- Postman: 115 requests, all passing

## [0.3.0] (Week 15): API documentation and deployment preparation
- OpenAPI 3 document with 26 operations
- Swagger UI at /api/v1/docs/
- CORS allow-list and helmet security headers
- DATABASE_URL support for Render deployment
- start:render script

## [0.2.0] (Week 14): Automated tests
- Jest unit tests with jest.mock for repositories
- Jest HTTP tests with supertest
- 26 tests passing, 75.6% line coverage

## [0.1.0] (Week 13): Gameplay and question bank
- Question sets and questions with nested CRUD
- Cover image upload
- Game sessions: create, join/rejoin, start/end
- Answer questions with server-decided scoring
- Leaderboard with shared ranks
- /results for Library Game Hub

## [0.0.1] (Week 12): Accounts and authentication
- Register, login, JWT tokens
- Role-based access (PLAYER, HOST, ADMIN)
- Bcrypt password hashing
- /auth/me endpoint

## [1.0.0] (Weeks 10 to 11): foundation
- Users table with school_id, full_name, email, role
- One seat per account per game
- Seed data for all tables
