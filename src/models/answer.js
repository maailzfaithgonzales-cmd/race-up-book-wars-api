// One answer a player submitted for one question in a session.
// Columns follow the data dictionary. No timestamps on this table.
module.exports = (sequelize, DataTypes) =>
  sequelize.define('Answer', {
    answer_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    player_id: { type: DataTypes.INTEGER, allowNull: false },
    question_id: { type: DataTypes.INTEGER, allowNull: false },
    choice_index: { type: DataTypes.INTEGER, allowNull: false },
    is_correct: { type: DataTypes.BOOLEAN, allowNull: false },
    answered_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  }, {
    tableName: 'answers',
    timestamps: false,
  });
