const express = require('express')
const router = express.Router()
const {Posts , Likes} = require('../models');
const { where } = require('sequelize');
const {validateToken} =  require('../middlewares/AuthMiddleware');
const { hashSync } = require('bcrypt');
const { route } = require('./Likes');

router.get('/', async(req,res)=>{
    const posts =await Posts.findAll({include:[Likes]});
    res.json(posts)                 
})

router.get('/likebyPostId', async(req,res)=>{
    const postId = req.query.postId;
    const posts =await Posts.findAll({include:{model:Likes, where : {PostId : postId}}});
    res.json(posts)                 
})
router.get('/:id', async(req,res)=>{
    const id = req.params.id;
    const post = await Posts.findByPk(id)
    res.json(post)
})


 
router.get('/post/:id', async (req,res)=>{
    const userId = req.params.id;
    const post =  await Posts.findAll({include: [Likes]},{where : { UserId : userId}}) 
    
    res.json(post)
})

router.post('/',validateToken , async (req,res)=>{
    const post = req.body;
    post.username = req.user.username;
    post.UserId = req.user.id;

    await Posts.create(post).then((post)=>{
        res.status(201).json(post)
    }).catch((err)=>{ 
        console.log(err);
        res.status(500).json({error: 'Something went wrong'})
    })
})

router.delete('/:postId',validateToken, async (req, res)=>{
    const postId = req.params.postId;
    await Posts.destroy({ where : { id: postId}}).then((result)=>{
        if(result === 1){
            res.status(200).json({msg:"post deleted successfully"})
        }else{
            res.status(404).json({error:"post not found"})
        }
    })
})

router.put('/title',validateToken, async (req,res)=>{
    const {newTitle ,id} = req.body;
    await Posts.update({title:newTitle}, {where : {id : id}});

    res.json(newTitle)  


})
router.put('/postText',validateToken, async (req,res)=>{
    const {newpostText ,id} = req.body;
    await Posts.update({postText:newpostText}, {where : {id : id}});

    res.json(newpostText)  


}) 

module.exports = router