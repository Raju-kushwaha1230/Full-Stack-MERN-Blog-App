
module.exports = (sequelize,DataTypes)=>{
    const Users =sequelize.define("Users",{
        email:{
            type:DataTypes.STRING,
            allowNull:false,
            unique:true
        },
        username: {
            type:DataTypes.STRING,
            allowNull:false,
        },

        password:{
            type:DataTypes.STRING,
            allowNull:false,
        }   
    })

    Users.associate = (models)=>{
        Users.hasMany(models.Comments,{
            onDelete:'cascade',
        }),
        Users.hasMany(models.Likes,{
            onDelete:"cascade"
        }),
        Users.hasMany(models.Posts,{
            onDelete:'cascade'
        }),
        Users.hasMany(models.Follows, {
            as: 'following',
            foreignKey: 'followerId',
            onDelete: 'cascade'
        }),
        Users.hasMany(models.Follows, {
            as: 'followers',
            foreignKey: 'followingId',
            onDelete: 'cascade'
        }),
        Users.hasMany(models.Notifications, {
            as: 'notifications',
            foreignKey: 'recipientId',
            onDelete: 'cascade'
        }),
        Users.hasMany(models.Notifications, {
            as: 'activity',
            foreignKey: 'actorId',
            onDelete: 'cascade'
        })

    }

    return Users
}
