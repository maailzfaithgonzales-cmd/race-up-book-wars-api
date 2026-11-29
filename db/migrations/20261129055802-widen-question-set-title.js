'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // The data dictionary says title is VARCHAR(150).
    await queryInterface.changeColumn('question_sets', 'title', {
      type: Sequelize.STRING(150),
      allowNull: false,
    });
  },

  async down(queryInterface, Sequelize) {
    // Titles longer than 100 characters would not fit any more, so cut them first.
    await queryInterface.sequelize.query('UPDATE question_sets SET title = LEFT(title, 100)');
    await queryInterface.changeColumn('question_sets', 'title', {
      type: Sequelize.STRING(100),
      allowNull: false,
    });
  },
};