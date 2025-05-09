module.exports = (sequalize , DataTypes)=>{
    const Comments = sequalize.define("Comments",{
        commentText:{
            type : DataTypes.STRING,
            allowNull :false,
            validate:{
                len:{
                    args:[1,255],
                    msg:"Comment must be between 1 and 255 characters"
                }
            }
        },
        username:{
            type:DataTypes.STRING,
            allowNull:false
        }
    
        }
    )
    return Comments;
}
 