// Rules for answering a question during a game.
// The server decides time and score. The client sends only question_id and choice_id.
const { sequelize } = require('../models');
const sessionService = require('./session.service');
const playerRepository = require('../repositories/player.repository');
const answerRepository = require('../repositories/answer.repository');
const questionRepository = require('../repositories/question.repository');
const progressRepository = require('../repositories/player-question-progress.repository');
const { conflict, badRequest, AppError } = require('../errors/app-error');

// 1 shelf = 1 point. Correct answer earns 1 point; wrong answer earns 0.
// elapsedMs is measured by the server but does not change points under this rule.
function pointsFor(question, isCorrect, elapsedMs) {
  return isCorrect ? 1 : 0;
}

async function answer(code, questionId, choiceId, user) {
  // 1. The game must exist.
  const session = await sessionService.findOrFail(code);

  // 2. The game must be running.
  if (session.status !== 'PLAYING') {
    throw conflict(
      'GAME_NOT_RUNNING',
      'This game is not running. Answers are only accepted while the game is PLAYING.'
    );
  }

  // 3. The caller must be seated in this game.
  const seat = await playerRepository.findSeat(session.session_id, user.user_id);
  if (!seat) {
    throw new AppError(403, 'NOT_SEATED', 'You are not seated in this game.');
  }

  // 4. question_id must be the current question.
  const currentQuestion = await questionRepository.findByPositionInSet(
    session.set_id,
    session.current_position
  );
  if (!currentQuestion) {
    throw conflict('NO_MORE_QUESTIONS', 'This game has no more questions.');
  }

  if (currentQuestion.question_id !== Number(questionId)) {
    throw conflict(
      'NOT_NEXT_QUESTION',
      `Question ${questionId} is not the current question. The current question is ${currentQuestion.question_id}.`
    );
  }

  // 5. choice_id must be a valid index for this question's choices.
  const choices = currentQuestion.choices || [];
  const choiceIndex = Number(choiceId);
  if (choiceIndex < 0 || choiceIndex >= choices.length) {
    throw badRequest(
      'INVALID_CHOICE',
      `Choice ${choiceId} does not exist for this question.`
    );
  }

  // 6. Not already answered (defense in depth; the DB unique constraint is the real guard).
  const existing = await answerRepository.findByPlayerAndQuestion(
    seat.player_id,
    currentQuestion.question_id
  );
  if (existing) {
    throw conflict('ALREADY_ANSWERED', 'You have already answered this question.');
  }

  const isCorrect = choiceIndex === currentQuestion.correct_index;
  const now = new Date();
  const startedAt = session.question_started_at
    ? new Date(session.question_started_at)
    : now;
  const elapsedMs = now - startedAt;
  const points = pointsFor(currentQuestion, isCorrect, elapsedMs);

  let createdAnswer;
  await sequelize.transaction(async (t) => {
    createdAnswer = await answerRepository.create(
      {
        player_id: seat.player_id,
        question_id: currentQuestion.question_id,
        choice_index: choiceIndex,
        is_correct: isCorrect,
        answered_at: now,
      },
      { transaction: t }
    );

    if (points > 0) {
      await playerRepository.incrementScore(seat.player_id, points, {
        transaction: t,
      });
    }

    let progress = await progressRepository.findByPlayerAndQuestion(
      seat.player_id,
      currentQuestion.question_id
    );
    if (progress) {
      await progressRepository.update(progress, {
        attempts: progress.attempts + 1,
        status: isCorrect ? 'CORRECT' : 'WRONG',
        completed_at: isCorrect ? now : progress.completed_at,
      }, { transaction: t });
    } else {
      await progressRepository.create(
        {
          player_id: seat.player_id,
          question_id: currentQuestion.question_id,
          status: isCorrect ? 'CORRECT' : 'WRONG',
          attempts: 1,
          completed_at: isCorrect ? now : null,
        },
        { transaction: t }
      );
    }
  });

  const updatedSeat = await playerRepository.findSeat(session.session_id, user.user_id);

  return {
    answer_id: createdAnswer.answer_id,
    question_id: currentQuestion.question_id,
    choice_index: choiceIndex,
    is_correct: isCorrect,
    points_earned: points,
    score: updatedSeat.shelf_position,
    answered_at: now,
  };
}

module.exports = { answer, pointsFor };
