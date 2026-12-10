const express = require("express");
const router = express.Router();
const { Users } = require("../models");
const bcrypt = require("bcrypt");
const { sign } = require("jsonwebtoken");
const { Op } = require("sequelize");
const { validateToken } = require("../middlewares/AuthMiddleware");



router.get("/auth",validateToken, async (req, res) => {
  console.log(req.user);
  res.json(req.user)
});

router.get('/search', async (req, res) => {
  const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (query.length < 2 || query.length > 100) {
    return res.status(400).json({ error: 'Search must be between 2 and 100 characters' });
  }

  const users = await Users.findAll({
    where: { username: { [Op.like]: `%${query}%` } },
    attributes: ['id', 'username'],
    order: [['username', 'ASC']],
    limit: 20,
  });

  res.json(users);
});

router.get('/:id', async (req,res)=>{
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'Invalid user id' });
  }
  const user = await Users.findByPk(id, { attributes: ['id', 'username'] });
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json([user]);
})

router.put('/changepassword', validateToken, async (req, res)=>{
  const {OldPassword, NewPassword} = req.body;
  const user = await Users.findOne({where : { username: req.user.username}})

  bcrypt.compare(OldPassword, user.password).then((match)=>{
    if(!match){
      res.json({error: "Old Password is incorrect"})
    }
    bcrypt.hash(NewPassword ,10).then(async(hash)=>{
      await Users.update({password: hash}, {where : {username : req.user.username}})
      res.json("Password Changed Successfully")
    })
  })
})

router.post("/", async (req, res) => {
  const {email, username, password } = req.body;
  if (!email || !username || !password) {
    return res.status(400).json({ error: 'Email, username, and password are required' });
  }

  const existingUsername = await Users.findOne({ where: { username } });
  if (existingUsername) {
    return res.status(409).json({ error: "Username already exists!!!" });
  }

  const existingEmail = await Users.findOne({ where: { email } });
  if (existingEmail) {
    return res.status(409).json({ error: "User already exists!!!" });
  }

  const hash = await bcrypt.hash(password, 10);
  await Users.create({ email, username, password: hash });
  res.status(201).json("success");
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await Users.findOne({ where: { email: email } });

  if (!user) return res.status(401).json({ error: "User Doesn't Exists" });
  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.status(401).json({ error: "password is incorrect " });
  }

  const accessToken = sign(
    { username: user.username, id: user.id },
    process.env.JWT_SECRET
  );
  res.json({ token: accessToken, username: user.username, email : user.email, id: user.id });
});

module.exports = router;
