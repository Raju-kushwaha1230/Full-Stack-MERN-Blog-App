const express = require('express')
const router = express.Router()
const {Likes} = require('../models');
const {validateToken} = require('../middlewares/AuthMiddleware');
const { json, where } = require('sequelize');
const {Posts} = require('../models')

router.get('/', async ( req, res)=>{
    const id =req.params.id;
    const likes = await Likes.findAll({includes : {model:Posts , where : {UserId : id }}})
    res.json(likes)
})


router.post('/',validateToken,async (req,res)=>{
    const {PostId} = req.body
    const UserId = req.user.id
  
    const foundlike = await Likes.findOne({where: { PostId:PostId , UserId: UserId}})
    if(!foundlike){
        Likes.create({PostId:PostId , UserId: UserId})
        res.json({liked:true})
    }
    else{
        Likes.destroy({where: { PostId:PostId , UserId: UserId}});
        res.json({liked: false})
    }
    
    

})





module.exports = router