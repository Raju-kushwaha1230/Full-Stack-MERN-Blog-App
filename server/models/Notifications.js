module.exports = (sequelize, DataTypes) => {
  const Notifications = sequelize.define('Notifications', {
    recipientId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    actorId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('like', 'comment', 'follow', 'story'),
      allowNull: false,
    },
    PostId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    read: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  })

  Notifications.associate = (models) => {
    Notifications.belongsTo(models.Users, {
      as: 'recipient',
      foreignKey: 'recipientId',
      onDelete: 'CASCADE',
    })
    Notifications.belongsTo(models.Users, {
      as: 'actor',
      foreignKey: 'actorId',
      onDelete: 'CASCADE',
    })
    Notifications.belongsTo(models.Posts, {
      as: 'post',
      foreignKey: 'PostId',
      onDelete: 'CASCADE',
    })
  }

  return Notifications
}
