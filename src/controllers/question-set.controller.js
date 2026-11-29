
const { matchedData } = require('express-validator');
const questionSetService = require('../services/question-set.service');
const { envelope } = require('../utils/paginate');
const fs = require('fs/promises');
const path = require('path');

const COVERS_DIR = path.join(__dirname, '..', '..', 'uploads', 'covers');


function removeFile(filename) {
  return fs.unlink(path.join(COVERS_DIR, filename)).catch(() => {});
}

function toJson(questionSet) {
  return {
    id: questionSet.set_id,
    title: questionSet.title,
    description: questionSet.description,
    subject: questionSet.subject,
    grade_level: questionSet.grade_level,
    host_id: questionSet.host_id,
    cover_url: questionSet.cover_file ? `/uploads/covers/${questionSet.cover_file}` : null,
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

async function uploadCover(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  try {
    const { questionSet, oldFile } = await questionSetService.setCover(id, req.file.filename, req.user);
    if (oldFile) await removeFile(oldFile);
    res.status(200).json(toJson(questionSet));
  } catch (error) {
    // The picture is already on disk. If the request is refused (404, 403), do not keep it.
    await removeFile(req.file.filename);
    throw error;
  }
}

module.exports = { list, get, create, update, remove, uploadCover };
