
const { Answer } = require('../models');

// Find one answer by player and question, or null.
function findByPlayerAndQuestion(playerId, questionId) {
  return Answer.findOne({
    where: { player_id: playerId, question_id: questionId },
  });
}

// Create a new answer row.
function create(data) {
  return Answer.create(data);
}

// Count how many questions a player has answered in a session's set.
function countAnsweredByPlayer(playerId) {
  return Answer.count({ where: { player_id: playerId } });
}

module.exports = {
  findByPlayerAndQuestion,
  create,
  countAnsweredByPlayer,
};
