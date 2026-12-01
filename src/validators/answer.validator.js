
const { body } = require('express-validator');

const questionId = () => body('question_id')
  .exists().withMessage('question_id is required').bail()
  .isInt({ min: 1 }).withMessage('question_id must be a positive whole number').bail()
  .toInt();

const choiceId = () => body('choice_id')
  .exists().withMessage('choice_id is required').bail()
  .isInt({ min: 0 }).withMessage('choice_id must be a whole number from 0 up').bail()
  .toInt();

const answerRules = [questionId(), choiceId()];

module.exports = { answerRules };
