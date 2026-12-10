const express = require('express')
const router = express.Router()
const {Likes, Notifications, Posts, sequelize} = require('../models');
const {validateToken} = require('../middlewares/AuthMiddleware');

router.get('/', async ( req, res)=>{
    const id =req.params.id;
    const likes = await Likes.findAll({includes : {model:Posts , where : {UserId : id }}})
    res.json(likes)
})


router.post('/',validateToken,async (req,res)=>{
    const {PostId} = req.body
    const postId = Number(PostId)
    if (!Number.isInteger(postId) || postId < 1) {
        return res.status(400).json({ error: 'Invalid story id' })
    }

    const post = await Posts.findByPk(postId, { attributes: ['id', 'UserId'] })
    if (!post) return res.status(404).json({ error: 'Story not found' })

    const UserId = req.user.id
    const foundlike = await Likes.findOne({where: { PostId:postId , UserId: UserId}})
    if (foundlike) {
        await foundlike.destroy()
        return res.json({liked:false})
    }

    await sequelize.transaction(async (transaction) => {
        await Likes.create({PostId:post.id , UserId}, { transaction })
        if (post.UserId !== UserId) {
            await Notifications.create({
                recipientId: post.UserId,
                actorId: UserId,
                type: 'like',
                PostId: post.id,
            }, { transaction })
        }
    })

    res.json({liked:true})
})





module.exports = router