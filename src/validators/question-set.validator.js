const { body, param, query } = require('express-validator');
const { pageRules, sortRules } = require('./list.validator');

// Limits come from the data dictionary: title 150, subject 100, grade_level 50.
const text = (field, min, max, required) => {
  const start = required
    ? body(field).exists().withMessage(`${field} is required`).bail()
    : body(field).optional();

  return start
    .isString().withMessage(`${field} must be text`).bail()
    .trim()
    .isLength({ min, max })
    .withMessage(`${field} must be ${min} to ${max} characters long`);
};

const optionalText = (field, max) =>
  body(field).optional()
    .isString().withMessage(`${field} must be text`).bail()
    .trim()
    .isLength({ max })
    .withMessage(`${field} must be at most ${max} characters long`);

const idParam = param('id')
  .isInt({ min: 1 })
  .withMessage('id must be a positive whole number')
  .bail()
  .toInt();

const fields = (required) => [
  optionalText('description', 1000),
  text('subject', 1, 100, required),
  text('grade_level', 1, 50, required),
];

// ?q= searches the title and the subject.
const searchRule = query('q').optional()
  .isString().withMessage('q must be text').bail()
  .trim()
  .isLength({ max: 100 })
  .withMessage('q must be at most 100 characters long');

  // ?include=questions loads the set's questions in the same answer.
const includeRule = query('include').optional()
  .isIn(['questions']).withMessage('include must be: questions');

const createRules = [text('title', 3, 150, true), ...fields(true)];
const updateRules = [idParam, text('title', 3, 150, false), ...fields(false)];
const listRules = [
  ...pageRules,
  ...sortRules(['set_id', 'title', 'subject', 'grade_level']),
  searchRule,
];
const readRules = [idParam, includeRule];

module.exports = { idParam, createRules, updateRules, listRules, readRules };