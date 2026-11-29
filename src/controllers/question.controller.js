const { matchedData } = require('express-validator');
const questionService = require('../services/question.service');
const { envelope } = require('../utils/paginate');

// Only the host who owns the set (or an admin) reaches this controller, and the
// question editor needs correct_index. Players never get this shape.
function toJson(question) {
  return {
    id: question.question_id,
    set_id: question.set_id,
    text: question.text,
    type: question.type,
    choices: question.choices,
    correct_index: question.correct_index,
    time_limit_sec: question.time_limit_sec,
    difficulty: question.difficulty,
  };
}

async function list(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const query = matchedData(req, { locations: ['query'] });
  const { rows, count } = await questionService.list(id, query, req.user);
  res.status(200).json(envelope(rows.map(toJson), count, query));
}

async function create(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const data = matchedData(req, { locations: ['body'] });
  const question = await questionService.create(id, data, req.user);
  res.status(201).json(toJson(question));
}

async function update(req, res) {
  const { id, questionId } = matchedData(req, { locations: ['params'] });
  const changes = matchedData(req, { locations: ['body'] });
  const question = await questionService.update(id, questionId, changes, req.user);
  res.status(200).json(toJson(question));
}

async function remove(req, res) {
  const { id, questionId } = matchedData(req, { locations: ['params'] });
  await questionService.remove(id, questionId, req.user);
  res.status(204).end();
}

module.exports = { list, create, update, remove };