// One question inside a question set. Columns follow the data dictionary.
// choices is a JSON array of answer texts; correct_index says which one is right.
module.exports = (sequelize, DataTypes) =>
  sequelize.define('Question', {
    question_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    set_id: { type: DataTypes.INTEGER, allowNull: false },
    text: { type: DataTypes.TEXT, allowNull: false },
    type: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'MULTIPLE_CHOICE' },
    choices: { type: DataTypes.JSON, allowNull: false },
    correct_index: { type: DataTypes.INTEGER, allowNull: false },
    time_limit_sec: { type: DataTypes.INTEGER, allowNull: false },
    difficulty: { type: DataTypes.STRING(20), defaultValue: 'MEDIUM' },
  }, {
    tableName: 'questions',
    timestamps: false,
  });