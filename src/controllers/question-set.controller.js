
const { matchedData } = require('express-validator');
const questionSetService = require('../services/question-set.service');
const { envelope } = require('../utils/paginate');

function toJson(questionSet) {
  return {
    id: questionSet.set_id,
    title: questionSet.title,
    description: questionSet.description,
    subject: questionSet.subject,
    grade_level: questionSet.grade_level,
    host_id: questionSet.host_id,
  };
}

async function list(req, res) {
  const query = matchedData(req, { locations: ['query'] });
  const { rows, count } = await questionSetService.list(req.user, query);
  res.status(200).json(envelope(rows.map(toJson), count, query));
}

function questionToJson(question) {
  return {
    id: question.question_id,
    text: question.text,
    type: question.type,
    choices: question.choices,
    time_limit_sec: question.time_limit_sec,
    difficulty: question.difficulty,
  };
}

async function get(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const { include } = matchedData(req, { locations: ['query'] });
  if (include === 'questions') {
    const { questionSet, questions } = await questionSetService.getWithQuestions(id, req.user);
    return res.status(200).json({ ...toJson(questionSet), questions: questions.map(questionToJson) });
  }
  const questionSet = await questionSetService.get(id, req.user);
  return res.status(200).json(toJson(questionSet));
}

async function create(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const questionSet = await questionSetService.create(data, req.user);
  res.status(201).json(toJson(questionSet));
}

async function update(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const changes = matchedData(req, { locations: ['body'] });
  const questionSet = await questionSetService.update(id, changes, req.user);
  res.status(200).json(toJson(questionSet));
}

async function remove(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  await questionSetService.remove(id, req.user);
  res.status(204).end();
}

module.exports = { list, get, create, update, remove };
