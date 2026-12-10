const express = require('express')
const router = express.Router()
const {Comments, Notifications, Posts, sequelize} = require('../models')
const {validateToken} = require('../middlewares/AuthMiddleware')


router.get('/', async(req,res)=>{
    const comments = await Comments.findAll()
   console.log(comments);
    res.json(comments)
})

router.get("/:postId", async (req,res)=>{
    const postId = req.params.postId;
    const comment = await Comments.findAll({where : {PostId : postId}})
    res.json(comment)

})

router.post('/', validateToken , async (req,res)=>{

    const { commentText, PostId } = req.body;
    if (typeof commentText !== 'string' || commentText.trim().length < 5 || commentText.trim().length > 255) {
        return res.status(400).json({error:"comment should be between 5 and 255 characters", msg:"comment should be between 5 and 255 characters"})
    }

    const post = await Posts.findByPk(PostId, { attributes: ['id', 'UserId'] })
    if (!post) return res.status(404).json({ error: 'Story not found' })

    const result = await sequelize.transaction(async (transaction) => {
        const createdComment = await Comments.create({
            commentText: commentText.trim(),
            username: req.user.username,
            UserId: req.user.id,
            PostId: post.id,
        }, { transaction })

        if (post.UserId !== req.user.id) {
            await Notifications.create({
                recipientId: post.UserId,
                actorId: req.user.id,
                type: 'comment',
                PostId: post.id,
            }, { transaction })
        }

        return createdComment
    })

    res.status(201).json(result)
})

router.delete("/:commentId",validateToken, async (req,res)=>{
    const commentId  = req.params.commentId
    const result = await Comments.destroy({where : {id:commentId, UserId: req.user.id}})
    if(result === 1){
        return res.status(200).json({msg:"comment deleted successfully"})
    }
    res.status(404).json({error:"comment not found"})

})
router.put("/:commentId",validateToken, async (req,res)=>{
    const commentid = req.params.commentId;
    const {commentText} = req.body;
    const result = await Comments.update(
        {commentText: commentText},
        { where : { id: commentid, UserId: req.user.id}}
    )
    if(result[0] === 1){
        return res.status(200).json({msg:"comment updated successfully"})
    }
    res.status(404).json({error:"comment not found"})
})

module.exports = router