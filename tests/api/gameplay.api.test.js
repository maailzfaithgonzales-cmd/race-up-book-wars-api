// HTTP tests for gameplay endpoints: question, answers, leaderboard.
const { app, request, bearer } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

// End all PLAYING games after each test so the same user can join a new game.
afterEach(async () => {
  await sequelize.query("UPDATE game_sessions SET status = 'ENDED', ended_at = NOW() WHERE status = 'PLAYING'");
});

async function createGame(hostToken) {
  const res = await request(app)
    .post('/api/v1/sessions')
    .set('Authorization', hostToken)
    .send({ set_id: 1, time_limit_sec: 30 });
  expect(res.status).toBe(201);
  return res.body.code;
}

async function startGame(code, hostToken) {
  const res = await request(app)
    .patch(`/api/v1/sessions/${code}`)
    .set('Authorization', hostToken)
    .send({ status: 'PLAYING' });
  expect(res.status).toBe(200);
}

async function joinPlayer(code, schoolId, nickname) {
  const token = await bearer(schoolId);
  const res = await request(app)
    .post(`/api/v1/sessions/${code}/players`)
    .set('Authorization', token)
    .send({ nickname });
  expect(res.status).toBe(201);
  return res.body.player_id;
}

describe('GET /sessions/:code/question', () => {
  test('returns 200 with current question when game is PLAYING', async () => {
    const hostToken = await bearer('2099-0001');
    const code = await createGame(hostToken);
    await joinPlayer(code, '2099-0002', 'Mika');
    await startGame(code, hostToken);

    const res = await request(app)
      .get(`/api/v1/sessions/${code}/question`)
      .set('Authorization', await bearer('2099-0002'));
    expect(res.status).toBe(200);
    expect(res.body.question_id).toBeDefined();
    expect(res.body.text).toBeDefined();
    expect(res.body.choices).toBeDefined();
    expect(res.body.is_correct).toBeUndefined();
  });

  test('returns 409 when game is not running', async () => {
    const hostToken = await bearer('2099-0001');
    const code = await createGame(hostToken);
    // Game is still WAITING, not started

    const res = await request(app)
      .get(`/api/v1/sessions/${code}/question`)
      .set('Authorization', await bearer('2099-0002'));
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('GAME_NOT_RUNNING');
  });
});

describe('POST /sessions/:code/answers', () => {
  test('returns 200 for a correct answer', async () => {
    const hostToken = await bearer('2099-0001');
    const code = await createGame(hostToken);
    await joinPlayer(code, '2099-0002', 'Mika');
    await startGame(code, hostToken);

    const questionRes = await request(app)
      .get(`/api/v1/sessions/${code}/question`)
      .set('Authorization', await bearer('2099-0002'));
    const questionId = questionRes.body.question_id;

    const res = await request(app)
      .post(`/api/v1/sessions/${code}/answers`)
      .set('Authorization', await bearer('2099-0002'))
      .send({ question_id: questionId, choice_id: 0 });
    expect(res.status).toBe(200);
    expect(res.body.points_earned).toBe(1);
    expect(res.body.score).toBe(1);
  });

  test('returns 409 for duplicate answer', async () => {
    const hostToken = await bearer('2099-0001');
    const code = await createGame(hostToken);
    await joinPlayer(code, '2099-0002', 'Mika');
    await startGame(code, hostToken);

    const questionRes = await request(app)
      .get(`/api/v1/sessions/${code}/question`)
      .set('Authorization', await bearer('2099-0002'));
    const questionId = questionRes.body.question_id;

    await request(app)
      .post(`/api/v1/sessions/${code}/answers`)
      .set('Authorization', await bearer('2099-0002'))
      .send({ question_id: questionId, choice_id: 0 });

    const res = await request(app)
      .post(`/api/v1/sessions/${code}/answers`)
      .set('Authorization', await bearer('2099-0002'))
      .send({ question_id: questionId, choice_id: 0 });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('ALREADY_ANSWERED');
  });

  test('returns 409 for wrong question', async () => {
    const hostToken = await bearer('2099-0001');
    const code = await createGame(hostToken);
    await joinPlayer(code, '2099-0002', 'Mika');
    await startGame(code, hostToken);

    const res = await request(app)
      .post(`/api/v1/sessions/${code}/answers`)
      .set('Authorization', await bearer('2099-0002'))
      .send({ question_id: 99999, choice_id: 0 });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('NOT_NEXT_QUESTION');
  });

  test('returns 403 for not seated player', async () => {
    const hostToken = await bearer('2099-0001');
    const code = await createGame(hostToken);
    await joinPlayer(code, '2099-0002', 'Mika');
    await startGame(code, hostToken);
    // Coco never joined this game
    const cocoToken = await bearer('2099-0006');

    const questionRes = await request(app)
      .get(`/api/v1/sessions/${code}/question`)
      .set('Authorization', await bearer('2099-0002'));
    const questionId = questionRes.body.question_id;

    const res = await request(app)
      .post(`/api/v1/sessions/${code}/answers`)
      .set('Authorization', cocoToken)
      .send({ question_id: questionId, choice_id: 0 });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('NOT_SEATED');
  });
});

describe('GET /sessions/:code/leaderboard', () => {
  test('returns 200 with ranked players', async () => {
    const hostToken = await bearer('2099-0001');
    const code = await createGame(hostToken);
    await joinPlayer(code, '2099-0002', 'Mika');
    await joinPlayer(code, '2099-0003', 'Tonio');
    await startGame(code, hostToken);

    const questionRes = await request(app)
      .get(`/api/v1/sessions/${code}/question`)
      .set('Authorization', await bearer('2099-0002'));
    const questionId = questionRes.body.question_id;

    await request(app)
      .post(`/api/v1/sessions/${code}/answers`)
      .set('Authorization', await bearer('2099-0002'))
      .send({ question_id: questionId, choice_id: 0 });

    const res = await request(app)
      .get(`/api/v1/sessions/${code}/leaderboard?limit=10`)
      .set('Authorization', await bearer('2099-0002'));
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body[0].rank).toBeDefined();
    expect(res.body[0].score).toBeDefined();
    expect(res.body[0].nickname).toBeDefined();
  });
});
