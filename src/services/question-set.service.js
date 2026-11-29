
const questionSetRepository = require('../repositories/question-set.repository');
const { notFound, forbidden } = require('../errors/app-error');
const questionRepository = require('../repositories/question.repository');

async function findOrFail(id) {
  const questionSet = await questionSetRepository.findById(id);

  if (!questionSet) {
    throw notFound(
      'QUESTION_SET_NOT_FOUND',
      `No question set has the id ${id}.`
    );
  }

  return questionSet;
}

function isOwner(questionSet, user) {
  return questionSet.host_id === user.user_id || user.role === 'ADMIN';
}

function list(user, query) {
  const hostId = user.role === 'ADMIN' ? null : user.user_id;
  return questionSetRepository.findAndCountAll({ ...query, hostId });
}

async function get(id, user) {
  const questionSet = await findOrFail(id);

  if (!isOwner(questionSet, user)) {
    throw forbidden('This question set belongs to another host.');
  }

  return questionSet;
}

function create(data, user) {
  return questionSetRepository.create({
    ...data,
    host_id: user.user_id,
  });
}

async function update(id, changes, user) {
  const questionSet = await get(id, user);
  return questionSetRepository.update(questionSet, changes);
}

async function remove(id, user) {
  const questionSet = await get(id, user);
  await questionSetRepository.remove(questionSet);
}

async function getWithQuestions(id, user) {
  const questionSet = await get(id, user);
  const questions = await questionRepository.findAllBySet(id);
  return { questionSet, questions };
}

async function setCover(id, filename, user) {
  const questionSet = await get(id, user);        // 404 or 403 first
  const oldFile = questionSet.cover_file;
  await questionSetRepository.update(questionSet, { cover_file: filename });
  return { questionSet, oldFile };
}

module.exports = {
  findOrFail,
  list,
  get,
  create,
  update,
  remove,
  getWithQuestions,
  setCover,
};
