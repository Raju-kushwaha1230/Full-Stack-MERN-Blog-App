module.exports = (sequelize, DataTypes) => {
  const Follows = sequelize.define('Follows', {
    followerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    followingId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  }, {
    indexes: [
      {
        unique: true,
        fields: ['followerId', 'followingId'],
      },
    ],
  })

  Follows.associate = (models) => {
    Follows.belongsTo(models.Users, {
      as: 'follower',
      foreignKey: 'followerId',
      onDelete: 'CASCADE',
    })
    Follows.belongsTo(models.Users, {
      as: 'following',
      foreignKey: 'followingId',
      onDelete: 'CASCADE',
    })
  }

  return Follows
}
