// Rules for the questions inside a question set.
const { sequelize } = require('../models');
const questionRepository = require('../repositories/question.repository');
const questionSetRepository = require('../repositories/question-set.repository');
const questionSetService = require('./question-set.service');
const { badRequest, notFound, conflict } = require('../errors/app-error');

const DEFAULT_TIME_LIMIT_SEC = 30;

// Lock the set's row until the transaction ends, so two edits cannot interleave.
function lockSet(setId, t) {
  return questionSetRepository.findById(setId, { transaction: t, lock: t.LOCK.UPDATE });
}

// Once a game has used the set, old answers depend on its questions: they are frozen.
async function ensureNotFrozen(setId, t) {
  if (await questionRepository.isSetUsed(setId, { transaction: t })) {
    throw conflict(
      'QUESTION_SET_FROZEN',
      'This question set was used in a game, so its questions can no longer be changed.'
    );
  }
}

async function findQuestionOrFail(setId, questionId, t) {
  const question = await questionRepository.findInSet(setId, questionId, { transaction: t });
  if (!question) {
    throw notFound('QUESTION_NOT_FOUND', `Question set ${setId} has no question ${questionId}.`);
  }
  return question;
}

async function list(setId, query, user) {
  await questionSetService.get(setId, user);          // 404 or 403 first
  return questionRepository.findAndCountBySet(setId, query);
}

async function create(setId, data, user) {
  await questionSetService.get(setId, user);
  return sequelize.transaction(async (t) => {
    await lockSet(setId, t);
    await ensureNotFrozen(setId, t);
    return questionRepository.create(
      { time_limit_sec: DEFAULT_TIME_LIMIT_SEC, ...data, set_id: setId },
      { transaction: t }
    );
  });
}

async function update(setId, questionId, changes, user) {
  await questionSetService.get(setId, user);
  return sequelize.transaction(async (t) => {
    await lockSet(setId, t);
    const question = await findQuestionOrFail(setId, questionId, t);
    await ensureNotFrozen(setId, t);

    // Only one of the two may be sent, so check the MERGED result.
    const choices = changes.choices ?? question.choices;
    const correctIndex = changes.correct_index ?? question.correct_index;
    if (correctIndex >= choices.length) {
      throw badRequest('INVALID_CORRECT_INDEX', 'correct_index must point at one of the choices.');
    }
    return questionRepository.update(question, changes, { transaction: t });
  });
}

async function remove(setId, questionId, user) {
  await questionSetService.get(setId, user);
  await sequelize.transaction(async (t) => {
    await lockSet(setId, t);
    const question = await findQuestionOrFail(setId, questionId, t);
    await ensureNotFrozen(setId, t);
    await questionRepository.remove(question, { transaction: t });
  });
}

module.exports = { list, create, update, remove };