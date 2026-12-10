const express = require('express')
const router = express.Router()
const {Posts , Likes, Follows, Notifications, sequelize} = require('../models');
const { Op, col, fn } = require('sequelize')
const {validateToken} =  require('../middlewares/AuthMiddleware');

router.get('/', async(req,res)=>{
    const posts =await Posts.findAll({include:[Likes]});
    res.json(posts)                 
})

router.get('/search', async (req, res) => {
    const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (query.length < 2 || query.length > 100) {
        return res.status(400).json({ error: 'Search must be between 2 and 100 characters' });
    }

    const posts = await Posts.findAll({
        where: {
            [Op.or]: [
                { title: { [Op.like]: `%${query}%` } },
                { postText: { [Op.like]: `%${query}%` } },
            ],
        },
        attributes: [
            'id',
            'title',
            'username',
            'UserId',
            'createdAt',
            [fn('SUBSTRING', col('postText'), 1, 280), 'excerpt'],
        ],
        order: [['createdAt', 'DESC']],
        limit: 20,
    });

    res.json(posts);
});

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
    const post =  await Posts.findAll({include: [Likes], where : { UserId : userId}})
    
    res.json(post)
})

router.post('/',validateToken , async (req,res)=>{
    const { title, postText } = req.body;
    if (!title || !postText) {
        return res.status(400).json({ error: 'A title and story are required' });
    }

    const post = await sequelize.transaction(async (transaction) => {
        const createdPost = await Posts.create({
            title,
            postText,
            username: req.user.username,
            UserId: req.user.id,
        }, { transaction });

        const followers = await Follows.findAll({
            where: { followingId: req.user.id },
            attributes: ['followerId'],
            transaction,
        });

        if (followers.length) {
            await Notifications.bulkCreate(followers.map(({ followerId }) => ({
                recipientId: followerId,
                actorId: req.user.id,
                type: 'story',
                PostId: createdPost.id,
            })), { transaction });
        }

        return createdPost;
    })

    res.status(201).json(post)
})

router.delete('/:postId',validateToken, async (req, res)=>{
    const postId = Number(req.params.postId);
    if (!Number.isInteger(postId) || postId < 1) {
        return res.status(400).json({ error: 'Invalid story id' });
    }

    const result = await Posts.destroy({ where : { id: postId, UserId: req.user.id }});
    if(result === 1){
        return res.status(200).json({msg:"post deleted successfully"});
    }
    res.status(404).json({error:"story not found or you do not own it"});
})

router.put('/title',validateToken, async (req,res)=>{
    const {newTitle ,id} = req.body;
    const postId = Number(id);
    const title = typeof newTitle === 'string' ? newTitle.trim() : '';
    if (!Number.isInteger(postId) || postId < 1) {
        return res.status(400).json({ error: 'Invalid story id' });
    }
    if (title.length < 5 || title.length > 100) {
        return res.status(400).json({ error: 'Titles must be between 5 and 100 characters' });
    }

    const post = await Posts.findOne({ where: { id: postId, UserId: req.user.id }});
    if (!post) return res.status(404).json({ error: 'Story not found or you do not own it' });
    await post.update({ title });
    res.json(title);


})
router.put('/postText',validateToken, async (req,res)=>{
    const {newpostText ,id} = req.body;
    const postId = Number(id);
    const postText = typeof newpostText === 'string' ? newpostText.trim() : '';
    if (!Number.isInteger(postId) || postId < 1) {
        return res.status(400).json({ error: 'Invalid story id' });
    }
    if (postText.length < 5) {
        return res.status(400).json({ error: 'Stories must be at least 5 characters' });
    }

    const post = await Posts.findOne({ where: { id: postId, UserId: req.user.id }});
    if (!post) return res.status(404).json({ error: 'Story not found or you do not own it' });
    await post.update({ postText });
    res.json(postText);


}) 

module.exports = router