const { Op } = require('sequelize');
const { Question, GameSession } = require('../models');
const { toOffset } = require('../utils/paginate');

// One page of a set's questions, plus the total count.
function findAndCountBySet(setId, { q, sort = 'question_id', order = 'asc', page, limit }) {
  const where = { set_id: setId };
  if (q) {
    // % and _ are wildcards in LIKE: escape them so they search as plain characters.
    where.text = { [Op.iLike]: `%${q.replace(/[\\%_]/g, '\\$&')}%` };
  }
  return Question.findAndCountAll({
    where,
    // sort was checked against a fixed list by the validator; question_id breaks ties.
    order: [[sort, order.toUpperCase()], ['question_id', 'ASC']],
    ...toOffset({ page, limit }),
  });
}

function findAllBySet(setId) {
  return Question.findAll({ where: { set_id: setId }, order: [['question_id', 'ASC']] });
}

// The question at this 1-based position within the set, ordered by question_id.
function findByPositionInSet(setId, position) {
  return Question.findOne({
    where: { set_id: setId },
    order: [['question_id', 'ASC']],
    offset: position - 1,
    limit: 1,
  });
}

// The question must belong to THAT set, so /question-sets/1/questions/50 cannot
// reach a question of another set.
function findInSet(setId, questionId, options = {}) {
  return Question.findOne({ where: { set_id: setId, question_id: questionId }, ...options });
}

function create(data, options = {}) {
  return Question.create(data, options);
}

function update(question, changes, options = {}) {
  return question.update(changes, options);
}

function remove(question, options = {}) {
  return question.destroy(options);
}

// A set is frozen once any game has used it.
async function isSetUsed(setId, options = {}) {
  const count = await GameSession.count({ where: { set_id: setId }, ...options });
  return count > 0;
}

module.exports = {
  findAndCountBySet,
  findAllBySet,
  findInSet,
  findByPositionInSet,
  create,
  update,
  remove,
  isSetUsed,
};