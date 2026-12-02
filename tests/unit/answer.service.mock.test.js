// Unit test for answer.service with mocked repositories.
// Uses jest.mock(...) to replace repositories with fakes.
jest.mock('../../src/repositories/player.repository');
jest.mock('../../src/repositories/answer.repository');
jest.mock('../../src/repositories/question.repository');
jest.mock('../../src/repositories/player-question-progress.repository');
jest.mock('../../src/services/session.service');

const playerRepository = require('../../src/repositories/player.repository');
const answerRepository = require('../../src/repositories/answer.repository');
const questionRepository = require('../../src/repositories/question.repository');
const progressRepository = require('../../src/repositories/player-question-progress.repository');
const sessionService = require('../../src/services/session.service');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

beforeEach(() => {
  jest.clearAllMocks();
});

function mockSession(status = 'PLAYING', questionId = 1, currentPosition = 1) {
  return {
    session_id: 10,
    set_id: 1,
    status,
    current_position: currentPosition,
    question_started_at: new Date(Date.now() - 5000),
  };
}

function mockPlayer(playerId = 5, seat = true) {
  return seat
    ? { player_id: playerId, session_id: 10, user_id: 2, nickname: 'TestPlayer', shelf_position: 0 }
    : null;
}

function mockQuestion(questionId = 1, correctIndex = 0) {
  return {
    question_id: questionId,
    set_id: 1,
    text: 'Test question?',
    choices: ['Yes', 'No'],
    correct_index: correctIndex,
    time_limit_sec: 20,
  };
}

test('answer refused when caller is not seated, repository create not called', async () => {
  const { answer } = require('../../src/services/answer.service');

  sessionService.findOrFail.mockResolvedValueOnce(mockSession());
  playerRepository.findSeat.mockReturnValueOnce(null); // not seated
  questionRepository.findByPositionInSet.mockReturnValueOnce(mockQuestion());

  await expect(answer('ABC123', 1, 0, { user_id: 99 })).rejects.toThrow();

  // The answer repository create must NOT have been called because the caller isn't seated.
  expect(answerRepository.create).not.toHaveBeenCalled();
  expect(playerRepository.incrementScore).not.toHaveBeenCalled();
});

test('correct answer inserts answer and increments score in transaction', async () => {
  const { answer } = require('../../src/services/answer.service');

  const seat = mockPlayer(5, true);
  sessionService.findOrFail.mockResolvedValueOnce(mockSession());
  playerRepository.findSeat.mockReturnValueOnce(seat).mockReturnValueOnce(seat);
  questionRepository.findByPositionInSet.mockReturnValueOnce(mockQuestion(1, 0));
  answerRepository.create.mockResolvedValueOnce({ answer_id: 42 });
  playerRepository.incrementScore.mockResolvedValueOnce([1, 1]);
  progressRepository.findByPlayerAndQuestion.mockResolvedValueOnce(null);
  progressRepository.create.mockResolvedValueOnce({});

  const result = await answer('ABC123', 1, 0, { user_id: 2 });

  expect(answerRepository.create).toHaveBeenCalled();
  expect(playerRepository.incrementScore).toHaveBeenCalledWith(
    5,
    1,
    expect.objectContaining({ transaction: expect.anything() })
  );
  expect(result.points_earned).toBe(1);
  expect(result.score).toBe(0);
});

test('wrong answer earns 0 points, score not incremented', async () => {
  const { answer } = require('../../src/services/answer.service');

  const seat = mockPlayer(5, true);
  sessionService.findOrFail.mockResolvedValueOnce(mockSession());
  playerRepository.findSeat.mockReturnValueOnce(seat).mockReturnValueOnce(seat);
  // correct_index is 0, choice_id is 1 -> wrong
  questionRepository.findByPositionInSet.mockReturnValueOnce(mockQuestion(1, 0));
  answerRepository.create.mockResolvedValueOnce({ answer_id: 43 });
  playerRepository.incrementScore.mockResolvedValueOnce([1, 1]);
  progressRepository.findByPlayerAndQuestion.mockResolvedValueOnce(null);
  progressRepository.create.mockResolvedValueOnce({});

  const result = await answer('ABC123', 1, 1, { user_id: 2 });

  expect(result.points_earned).toBe(0);
  expect(playerRepository.incrementScore).not.toHaveBeenCalled();
  expect(result.score).toBe(0);
});
