const express = require("express");
const router = express.Router();
const { Users } = require("../models");
const bcrypt = require("bcrypt");
const { where } = require("sequelize");
const { sign } = require("jsonwebtoken");
const { validateToken } = require("../middlewares/AuthMiddleware");



router.get("/auth",validateToken, async (req, res) => {
  console.log(req.user);
  res.json(req.user)
});
 
router.get('/:id', async (req,res)=>{
  const id = req.params.id;
  const user = await Users.findAll({where :{id : id}})
  res.json(user)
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
  const ExistUsername = await Users.findAll({ where : { username : username } });
  if (ExistUsername.length > 0) res.json({ error: "Username already exists!!!" });

  const ExistUser = await Users.findOne({ where: { email: email  } });
  if (ExistUser) res.json({ error: "User already exists!!!" });

  bcrypt.hash(password, 10).then((hash) => {
    Users.create({
      email: email,
      username: username,
      password: hash,
    });
    res.json("success"); 
  });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await Users.findOne({ where: { email: email } });

  if (!user) return res.json({ error: "User Doesn't Exists" });
  bcrypt.compare(password, user.password).then((match) => {
    if (!match) {
      res.json({ error: "password is incorrect " });
    } else {  
      const accessToken = sign(
        { username: user.username, id: user.id },
        process.env.JWT_SECRET
      );
      res.json({ token: accessToken, username: user.username, email : user.email, id: user.id });
    }
  });
});

module.exports = router;
