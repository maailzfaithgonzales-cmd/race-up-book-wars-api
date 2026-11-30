// One player's progress on one question in a session.
// Columns follow the data dictionary. No timestamps on this table.
module.exports = (sequelize, DataTypes) =>
  sequelize.define('PlayerQuestionProgress', {
    progress_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    player_id: { type: DataTypes.INTEGER, allowNull: false },
    question_id: { type: DataTypes.INTEGER, allowNull: false },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'PENDING' },
    attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    completed_at: { type: DataTypes.DATE },
  }, {
    tableName: 'player_question_progress',
    timestamps: false,
  });
