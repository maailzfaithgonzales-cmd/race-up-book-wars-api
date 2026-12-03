// ONE Sequelize instance (one connection pool) for the whole API.
// Every other file imports it from here - nobody opens a second one.
const { Sequelize, DataTypes } = require('sequelize');
const env = require('../config/env');
const dbConfig = require('../config/database')[env.nodeEnv];

const sequelize = dbConfig.url
  ? new Sequelize(dbConfig.url, dbConfig)
  : new Sequelize(dbConfig.database, dbConfig.username, dbConfig.password, dbConfig);

// Week 11: load your models here, one line each, then add their associations.
// Example:
//   const User = require('./user')(sequelize, DataTypes);
//   const Player = require('./player')(sequelize, DataTypes);
//   User.hasMany(Player, { foreignKey: 'user_id' });
//   Player.belongsTo(User, { foreignKey: 'user_id' });

const User = require('./user')(sequelize, DataTypes);
const QuestionSet = require('./question-set')(sequelize, DataTypes);
const Answer = require('./answer')(sequelize, DataTypes);
const PlayerQuestionProgress = require('./player-question-progress')(sequelize, DataTypes);

User.hasMany(QuestionSet, { foreignKey: 'host_id' });
QuestionSet.belongsTo(User, { foreignKey: 'host_id', as: 'host' });

const Question = require('./question')(sequelize, DataTypes);
QuestionSet.hasMany(Question, { foreignKey: 'set_id' });
Question.belongsTo(QuestionSet, { foreignKey: 'set_id' });

const GameSession = require('./game-session')(sequelize, DataTypes);
const Player = require('./player')(sequelize, DataTypes);

GameSession.belongsTo(User, { foreignKey: 'host_user_id', as: 'host' });
GameSession.belongsTo(QuestionSet, { foreignKey: 'set_id' });
GameSession.hasMany(Player, { foreignKey: 'session_id' });
Player.belongsTo(GameSession, { foreignKey: 'session_id' });
Player.belongsTo(User, { foreignKey: 'user_id' });
User.hasMany(Player, { foreignKey: 'user_id' });
module.exports = {
  sequelize,
  Sequelize,
  DataTypes,
  User,
  QuestionSet,
  Question,
  Answer,
  PlayerQuestionProgress,
  GameSession,
  Player,
};
