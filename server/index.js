const express = require('express')
const app = express()

const cors = require('cors')
const db = require('./models')
const port = Number(process.env.PORT) || 3001

if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET must be set in server/.env')
}

app.use(express.json())
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean)
app.use(cors({ origin: allowedOrigins }))
const postRouter = require('./routes/Posts')
const commentRouter = require('./routes/Comments')
const auth = require('./routes/Users')
const likeRouter = require('./routes/Likes')
const followRouter = require('./routes/Follows')
const notificationRouter = require('./routes/Notifications')
const aiRouter = require('./routes/AI')

app.use('/posts',postRouter)
app.use('/comments',commentRouter)
app.use('/auth',auth)
app.use('/likes',likeRouter)
app.use('/follows', followRouter)
app.use('/notifications', notificationRouter)
app.use('/ai', aiRouter)


app.get('/', (req, res) => {

  res.send('Hello World!')
})

const ensureCommentAuthorColumn = async () => {
    const queryInterface = db.sequelize.getQueryInterface()
    const columns = await queryInterface.describeTable('Comments')
    if (!columns.UserId) {
        await queryInterface.addColumn('Comments', 'UserId', {
            type: db.Sequelize.INTEGER,
            allowNull: true,
            references: { model: 'Users', key: 'id' },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
        })
    }

    await db.sequelize.query(
        'UPDATE `Comments` AS c INNER JOIN `Users` AS u ON u.`username` = c.`username` SET c.`UserId` = u.`id` WHERE c.`UserId` IS NULL'
    )
}

db.sequelize.sync().then(()=>{
    return ensureCommentAuthorColumn()
}).then(() => {
    app.listen(port, '0.0.0.0', () => {
        console.log(`  app listening on port ${port}`)
    })
}).catch((error) => {
    console.error('Database synchronization failed; server did not start:', error)
    process.exit(1)
})
