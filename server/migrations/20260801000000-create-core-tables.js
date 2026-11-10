'use strict';

// Creates the six core TixHub tables described in report section 3.6.6 (ER diagram):
// Users, SellerProfiles, Events, Tickets, Orders, Reviews.
module.exports = {
  async up(queryInterface, Sequelize) {
    const timestamps = {
      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updatedAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    };

    await queryInterface.createTable('Users', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      fullName: { type: Sequelize.STRING(120), allowNull: false },
      email: { type: Sequelize.STRING(160), allowNull: false, unique: true },
      phone: { type: Sequelize.STRING(40) },
      passwordHash: { type: Sequelize.STRING, allowNull: false },
      ...timestamps,
    });

    await queryInterface.createTable('SellerProfiles', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      userId: {
        type: Sequelize.INTEGER, allowNull: false, unique: true,
        references: { model: 'Users', key: 'id' }, onDelete: 'CASCADE',
      },
      publicId: { type: Sequelize.STRING(60), allowNull: false, unique: true },
      displayName: { type: Sequelize.STRING(120), allowNull: false },
      initials: { type: Sequelize.STRING(4), allowNull: false },
      identityStatus: { type: Sequelize.STRING(60), defaultValue: 'New seller' },
      identityVerified: { type: Sequelize.BOOLEAN, defaultValue: false },
      responseLabel: { type: Sequelize.STRING(80), defaultValue: 'New marketplace seller' },
      memberSince: { type: Sequelize.STRING(4) },
      ratingSum: { type: Sequelize.FLOAT, defaultValue: 0 },
      reviewCount: { type: Sequelize.INTEGER, defaultValue: 0 },
      completedSales: { type: Sequelize.INTEGER, defaultValue: 0 },
      deliveredOrders: { type: Sequelize.INTEGER, defaultValue: 0 },
      totalOrders: { type: Sequelize.INTEGER, defaultValue: 0 },
      trustScore: { type: Sequelize.INTEGER, allowNull: true },
      ...timestamps,
    });

    await queryInterface.createTable('Events', {
      id: { type: Sequelize.STRING(40), primaryKey: true },
      aliases: { type: Sequelize.JSONB, defaultValue: [] },
      title: { type: Sequelize.STRING(160), allowNull: false },
      category: { type: Sequelize.STRING(40), allowNull: false },
      type: { type: Sequelize.STRING(60) },
      competition: { type: Sequelize.STRING(120) },
      eventDate: { type: Sequelize.DATEONLY, allowNull: false },
      kickoff: { type: Sequelize.STRING(5) },
      venueName: { type: Sequelize.STRING(120), allowNull: false },
      city: { type: Sequelize.STRING(60), allowNull: false },
      country: { type: Sequelize.STRING(60), defaultValue: 'Saudi Arabia' },
      area: { type: Sequelize.STRING(60) },
      faceValue: { type: Sequelize.INTEGER, allowNull: false },
      meta: { type: Sequelize.JSONB, defaultValue: {} },
      ...timestamps,
    });

    await queryInterface.createTable('Tickets', {
      id: { type: Sequelize.STRING(60), primaryKey: true },
      eventId: {
        type: Sequelize.STRING(40), allowNull: false,
        references: { model: 'Events', key: 'id' }, onDelete: 'CASCADE',
      },
      sellerProfileId: {
        type: Sequelize.INTEGER, allowNull: false,
        references: { model: 'SellerProfiles', key: 'id' }, onDelete: 'CASCADE',
      },
      stand: { type: Sequelize.STRING(60) },
      section: { type: Sequelize.STRING(60) },
      row: { type: Sequelize.STRING(20) },
      seats: { type: Sequelize.STRING(40) },
      quantity: { type: Sequelize.INTEGER, allowNull: false },
      view: { type: Sequelize.STRING(80) },
      viewScore: { type: Sequelize.INTEGER, defaultValue: 75 },
      transferType: { type: Sequelize.STRING(60), defaultValue: 'Mobile transfer' },
      faceValue: { type: Sequelize.INTEGER },
      price: { type: Sequelize.INTEGER, allowNull: false },
      fee: { type: Sequelize.INTEGER, allowNull: false },
      status: {
        type: Sequelize.ENUM('Submitted for review', 'Active', 'Sold', 'Withdrawn', 'Rejected'),
        defaultValue: 'Active',
      },
      label: { type: Sequelize.STRING(30), defaultValue: '' },
      ticketFile: { type: Sequelize.STRING },
      location: { type: Sequelize.JSONB, defaultValue: {} },
      ...timestamps,
    });

    await queryInterface.createTable('Orders', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      reference: { type: Sequelize.STRING(30), allowNull: false, unique: true },
      buyerId: {
        type: Sequelize.INTEGER, allowNull: false,
        references: { model: 'Users', key: 'id' }, onDelete: 'CASCADE',
      },
      ticketId: {
        type: Sequelize.STRING(60), allowNull: false,
        references: { model: 'Tickets', key: 'id' }, onDelete: 'CASCADE',
      },
      quantity: { type: Sequelize.INTEGER, allowNull: false },
      ticketPrice: { type: Sequelize.INTEGER, allowNull: false },
      fee: { type: Sequelize.INTEGER, allowNull: false },
      total: { type: Sequelize.INTEGER, allowNull: false },
      status: {
        type: Sequelize.ENUM('pending', 'confirmed', 'delivered', 'cancelled'),
        defaultValue: 'pending',
      },
      buyerName: { type: Sequelize.STRING(120) },
      buyerEmail: { type: Sequelize.STRING(160) },
      buyerPhone: { type: Sequelize.STRING(40) },
      cardLast4: { type: Sequelize.STRING(4) },
      confirmedAt: { type: Sequelize.DATE },
      deliveredAt: { type: Sequelize.DATE },
      ...timestamps,
    });

    await queryInterface.createTable('Reviews', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      orderId: {
        type: Sequelize.INTEGER, allowNull: true, unique: true,
        references: { model: 'Orders', key: 'id' }, onDelete: 'SET NULL',
      },
      sellerProfileId: {
        type: Sequelize.INTEGER, allowNull: false,
        references: { model: 'SellerProfiles', key: 'id' }, onDelete: 'CASCADE',
      },
      buyerId: {
        type: Sequelize.INTEGER, allowNull: true,
        references: { model: 'Users', key: 'id' }, onDelete: 'SET NULL',
      },
      rating: { type: Sequelize.INTEGER, allowNull: false },
      tags: { type: Sequelize.JSONB, defaultValue: [] },
      comment: { type: Sequelize.TEXT },
      ...timestamps,
    });

    await queryInterface.addIndex('Tickets', ['eventId', 'status']);
    await queryInterface.addIndex('Orders', ['buyerId']);
    await queryInterface.addIndex('Orders', ['ticketId', 'status']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Reviews');
    await queryInterface.dropTable('Orders');
    await queryInterface.dropTable('Tickets');
    await queryInterface.dropTable('Events');
    await queryInterface.dropTable('SellerProfiles');
    await queryInterface.dropTable('Users');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_Tickets_status";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_Orders_status";');
  },
};
