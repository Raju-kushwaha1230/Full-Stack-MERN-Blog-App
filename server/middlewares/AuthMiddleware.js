const {verify} = require('jsonwebtoken')

const validateToken = async (req,res,next)=>{

    const accessToken = req.header('accessToken')

    if(!accessToken) return res.json({error:"User not logged In "})

    try{
        const validToken = verify(accessToken, process.env.JWT_SECRET)
        req.user = validToken
        if(validToken){
            return next();
        }
    }catch(err){
        return res.json({error:err})
    }
}   

module.exports = {validateToken};