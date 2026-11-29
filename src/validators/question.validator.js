const { body, param, query } = require('express-validator');
const { pageRules, sortRules } = require('./list.validator');

const TYPES = ['MULTIPLE_CHOICE'];
const DIFFICULTIES = ['EASY', 'MEDIUM', 'HARD'];

// /question-sets/:id/questions/:questionId
const setIdParam = param('id')
  .isInt({ min: 1 }).withMessage('id must be a positive whole number').bail().toInt();
const questionIdParam = param('questionId')
  .isInt({ min: 1 }).withMessage('questionId must be a positive whole number').bail().toInt();

const field = (name, required) => (required
  ? body(name).exists().withMessage(`${name} is required`).bail()
  : body(name).optional());

const text = (required) => field('text', required)
  .isString().withMessage('text must be text').bail()
  .trim()
  .isLength({ min: 3, max: 500 }).withMessage('text must be 3 to 500 characters long');

const type = () => body('type').optional()
  .isIn(TYPES).withMessage(`type must be ${TYPES.join(' or ')}`);

const choices = (required) => field('choices', required)
  .isArray({ min: 2, max: 4 }).withMessage('choices must be a list of 2 to 4 answers').bail()
  .customSanitizer((list) => list.map((c) => (typeof c === 'string' ? c.trim() : c)))
  .custom((list) => list.every((c) => typeof c === 'string' && c.length >= 1 && c.length <= 200))
  .withMessage('each choice must be text of 1 to 200 characters').bail()
  .custom((list) => new Set(list.map((c) => c.toLowerCase())).size === list.length)
  .withMessage('no two choices may be the same');

// 0 is the first choice. On create the range is checked here. On update the
// service checks it against the merged result, because only one of the two may be sent.
const correctIndex = (required) => field('correct_index', required)
  .isInt({ min: 0, max: 3 }).withMessage('correct_index must be a whole number from 0 to 3').bail()
  .toInt()
  .custom((value, { req }) => !Array.isArray(req.body.choices) || value < req.body.choices.length)
  .withMessage('correct_index must point at one of the choices');

const timeLimit = () => body('time_limit_sec').optional()
  .isInt({ min: 1, max: 600 }).withMessage('time_limit_sec must be a whole number from 1 to 600').bail()
  .toInt();

const difficulty = () => body('difficulty').optional()
  .isIn(DIFFICULTIES).withMessage(`difficulty must be one of: ${DIFFICULTIES.join(', ')}`);

const search = query('q').optional()
  .isString().withMessage('q must be text').bail()
  .trim()
  .isLength({ max: 100 }).withMessage('q must be at most 100 characters long');

const body_ = (required) => [
  text(required), type(), choices(required), correctIndex(required), timeLimit(), difficulty(),
];

const createRules = [setIdParam, ...body_(true)];
const updateRules = [setIdParam, questionIdParam, ...body_(false)];
const idsRules = [setIdParam, questionIdParam];
const listRules = [
  setIdParam,
  ...pageRules,
  ...sortRules(['question_id', 'difficulty', 'time_limit_sec']),
  search,
];

module.exports = { setIdParam, createRules, updateRules, idsRules, listRules };