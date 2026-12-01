
const { matchedData } = require('express-validator');
const sessionService = require('../services/session.service');
const playerRepository = require('../repositories/player.repository');
const questionRepository = require('../repositories/question.repository');
const { conflict, notFound } = require('../errors/app-error');

function toJson(question, session) {
  return {
    question_id: question.question_id,
    text: question.text,
    choices: question.choices,
    // is_correct is never sent to the client.
    position: session.current_position,
    time_limit_sec: question.time_limit_sec,
  };
}

async function getCurrentQuestion(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });

  const session = await sessionService.findOrFail(code);

  if (session.status !== 'PLAYING') {
    throw conflict(
      'GAME_NOT_RUNNING',
      'This game is not running. The current question is only available while the game is PLAYING.'
    );
  }

  const seat = await playerRepository.findSeat(session.session_id, req.user.user_id);
  if (!seat) {
    throw conflict('NOT_SEATED', 'You are not seated in this game.');
  }

  const question = await questionRepository.findByPositionInSet(
    session.set_id,
    session.current_position
  );
  if (!question) {
    throw notFound('NO_CURRENT_QUESTION', 'This game has no current question.');
  }

    res.status(200).json(toJson(question, session));
}

module.exports = { getCurrentQuestion };
