const express = require('express')
const app = express()
const port = 3001

const cors = require('cors')
const db = require('./models')


app.use(express.json())
app.use(cors())
const postRouter = require('./routes/Posts')
const commentRouter = require('./routes/Comments')
const auth = require('./routes/Users')
const likeRouter = require('./routes/Likes')

app.use('/posts',postRouter)
app.use('/comments',commentRouter)
app.use('/auth',auth)
app.use('/likes',likeRouter)


app.get('/', (req, res) => {

  res.send('Hello Wordl!')
})

db.sequelize.sync().then(()=>{
    app.listen(port, () => {
        console.log(`  app listening on port ${port}`)
      })
})
