module.exports = (sequelize, DataTypes) => {
    const Comments = sequelize.define('Comments', {
        commentText: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                len: {
                    args: [1, 255],
                    msg: 'Comment must be between 1 and 255 characters'
                }
            }
        },
        username: {
            type: DataTypes.STRING,
            allowNull: false
        }
    })

    Comments.associate = (models) => {
        Comments.belongsTo(models.Users, {
            foreignKey: 'UserId',
            onDelete: 'CASCADE'
        })
        Comments.belongsTo(models.Posts, {
            foreignKey: 'PostId',
            onDelete: 'CASCADE'
        })
    }

    return Comments
}