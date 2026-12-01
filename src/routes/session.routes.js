
const { Router } = require('express');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');
const rules = require('../validators/session.validator');
const answerRules = require('../validators/answer.validator');
const { pageRules } = require('../validators/list.validator');
const sessionController = require('../controllers/session.controller');
const playerController = require('../controllers/player.controller');
const questionController = require('../controllers/session-question.controller');
const answerController = require('../controllers/answer.controller');
const leaderboardController = require('../controllers/leaderboard.controller');

const router = Router();

router.post(
  '/',
  requireUser('HOST', 'ADMIN'),
  rules.createRules,
  validate,
  sessionController.create
);

router.get(
  '/:code',
  rules.codeParam,
  validate,
  sessionController.get
);

router.patch(
  '/:code',
  requireUser('HOST', 'ADMIN'),
  rules.statusRules,
  validate,
  sessionController.changeStatus
);

// Players are part of a session.
router.post(
  '/:code/players',
  requireUser(),
  rules.joinRules,
  validate,
  playerController.join
);

router.get(
  '/:code/players',
  rules.codeParam,
  validate,
  playerController.list
);

// Gameplay: only while the game is PLAYING.
router.get(
  '/:code/question',
  requireUser(),
  rules.codeParam,
  validate,
  questionController.getCurrentQuestion
);

router.post(
  '/:code/answers',
  requireUser(),
  rules.codeParam,
  answerRules.answerRules,
  validate,
  answerController.submitAnswer
);

router.get(
  '/:code/leaderboard',
  rules.codeParam,
  ...pageRules,
  validate,
  leaderboardController.list
);

module.exports = router;
