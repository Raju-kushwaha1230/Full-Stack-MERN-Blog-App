const express = require('express')
const router = express.Router()
const {Comments} = require('../models')
const { where } = require('sequelize')
const jwt  = require('jsonwebtoken')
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

    const comments = req.body;
    if(comments.commentText.length < 5) {
        return res.status(400).json({error:"comment should be more than 5 characters", msg:"comment should be more than 5 characters"})
    }
    const username = req.user.username;
    comments.username = username
    await Comments.create(comments).then((result) => {
       
        res.status(201).json(result)
    }).catch((err) => {
        console.log(err);
        res.status(500).json({error:"something went wrong with post method" , msg:msg})
    });
})

router.delete("/:commentId",validateToken, async (req,res)=>{
    const commentId  = req.params.commentId
    Comments.destroy({where : {id:commentId}}).then((result) => {
        if(result === 1){
            res.status(200).json({msg:"comment deleted successfully"})
        }else{
            res.status(404).json({error:"comment not found"})
        }
    }).catch((err) => {
        console.log(err);
        res.status(500).json({error:"something went wrong with delete method"})
    });

})
router.put("/:commentId",validateToken, async (req,res)=>{
    const commentid = req.params.commentId;
    const {commentText} = req.body;
    await Comments.update({commentText: commentText}, { where : { id: commentid}}).then((result)=>{
        if(result[0] === 1){
            res.status(200).json({msg:"comment updated successfully"})
        }else{
            res.status(404).json({error:"comment not found"})
        }
    })
})

module.exports = router