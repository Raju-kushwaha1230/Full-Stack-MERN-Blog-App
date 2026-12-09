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
    .map((origin) => origin.trim())
    .filter(Boolean)
app.use(cors({ origin: allowedOrigins }))
const postRouter = require('./routes/Posts')
const commentRouter = require('./routes/Comments')
const auth = require('./routes/Users')
const likeRouter = require('./routes/Likes')

app.use('/posts',postRouter)
app.use('/comments',commentRouter)
app.use('/auth',auth)
app.use('/likes',likeRouter)


app.get('/', (req, res) => {

  res.send('Hello World!')
})

db.sequelize.sync().then(()=>{
    app.listen(port, '0.0.0.0', () => {
        console.log(`  app listening on port ${port}`)
      })
}).catch((error) => {
    console.error('Database synchronization failed; server did not start:', error)
    process.exit(1)
})
