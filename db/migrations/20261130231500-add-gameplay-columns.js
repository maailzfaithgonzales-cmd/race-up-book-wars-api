'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('game_sessions', 'current_position', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
    });

    await queryInterface.addColumn('game_sessions', 'question_started_at', {
      type: Sequelize.DATE,
      allowNull: true,
    });

    await queryInterface.addConstraint('answers', {
      type: 'unique',
      name: 'uq_one_answer_per_player_question',
      fields: ['player_id', 'question_id'],
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeConstraint('answers', 'uq_one_answer_per_player_question');
    await queryInterface.removeColumn('game_sessions', 'question_started_at');
    await queryInterface.removeColumn('game_sessions', 'current_position');
  },
};
