'use strict';

// User feedback collected from the in-app feedback form (user acceptance testing).
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Feedback', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      // Plain column (no foreign key) so resetting the demo data never deletes feedback.
      userId: { type: Sequelize.INTEGER, allowNull: true },
      name: { type: Sequelize.STRING(80) },
      role: { type: Sequelize.STRING(40) },
      device: { type: Sequelize.STRING(20) },
      tasksTried: { type: Sequelize.JSONB, defaultValue: [] },
      ratings: { type: Sequelize.JSONB, allowNull: false },
      overall: { type: Sequelize.INTEGER, allowNull: false },
      likedMost: { type: Sequelize.TEXT },
      improve: { type: Sequelize.TEXT },
      problems: { type: Sequelize.TEXT },
      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updatedAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('Feedback');
  },
};
