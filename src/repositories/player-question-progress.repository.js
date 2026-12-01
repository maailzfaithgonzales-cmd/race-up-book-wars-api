
const { PlayerQuestionProgress } = require('../models');

// Find one progress row by player and question, or null.
function findByPlayerAndQuestion(playerId, questionId) {
  return PlayerQuestionProgress.findOne({
    where: { player_id: playerId, question_id: questionId },
  });
}

// Create a new progress row.
function create(data) {
  return PlayerQuestionProgress.create(data);
}

// Update an existing progress row.
function update(progress, changes) {
  return progress.update(changes);
}

module.exports = {
  findByPlayerAndQuestion,
  create,
  update,
};
