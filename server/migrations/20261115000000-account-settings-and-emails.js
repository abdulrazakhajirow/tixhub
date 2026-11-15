'use strict';

// Adds account settings to Users and an EmailMessages table (the email outbox / inbox).
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Users', 'notifyEmail', { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true });
    await queryInterface.addColumn('Users', 'avatarFile', { type: Sequelize.STRING });
    await queryInterface.addColumn('Users', 'passwordChangedAt', { type: Sequelize.DATE });
    await queryInterface.addColumn('Users', 'deletedAt', { type: Sequelize.DATE });

    await queryInterface.createTable('EmailMessages', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      userId: {
        type: Sequelize.INTEGER, allowNull: true,
        references: { model: 'Users', key: 'id' }, onDelete: 'SET NULL',
      },
      toEmail: { type: Sequelize.STRING(160), allowNull: false },
      kind: { type: Sequelize.STRING(40), allowNull: false },
      subject: { type: Sequelize.STRING(200), allowNull: false },
      body: { type: Sequelize.TEXT, allowNull: false },
      // saved = in TixHub inbox only, sent = also delivered by SMTP, failed = SMTP error, muted = user turned emails off
      status: { type: Sequelize.STRING(20), allowNull: false, defaultValue: 'saved' },
      error: { type: Sequelize.STRING(300) },
      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updatedAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.addIndex('EmailMessages', ['userId', 'createdAt']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('EmailMessages');
    await queryInterface.removeColumn('Users', 'deletedAt');
    await queryInterface.removeColumn('Users', 'passwordChangedAt');
    await queryInterface.removeColumn('Users', 'avatarFile');
    await queryInterface.removeColumn('Users', 'notifyEmail');
  },
};
