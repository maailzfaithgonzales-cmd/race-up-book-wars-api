const { body, param } = require('express-validator');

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

const createRules = [text('title', 3, 150, true), ...fields(true)];
const updateRules = [idParam, text('title', 3, 150, false), ...fields(false)];

module.exports = { idParam, createRules, updateRules };