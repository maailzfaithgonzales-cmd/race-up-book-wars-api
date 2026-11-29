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

## M4 · Automated tests and server preparation

## M5 · API documentation and deployment

## M6 · The SE1 portfolio and the release

## M7 · The Test Report
