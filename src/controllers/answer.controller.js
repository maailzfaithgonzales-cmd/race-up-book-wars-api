
const { matchedData } = require('express-validator');
const answerService = require('../services/answer.service');

function toJson(result) {
  return {
    answer_id: result.answer_id,
    question_id: result.question_id,
    choice_index: result.choice_index,
    is_correct: result.is_correct,
    points_earned: result.points_earned,
    score: result.score,
    answered_at: result.answered_at,
  };
}

async function submitAnswer(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const { question_id, choice_id } = matchedData(req, { locations: ['body'] });

  const result = await answerService.answer(code, question_id, choice_id, req.user);

  res.status(200).json(toJson(result));
}

module.exports = { submitAnswer };
