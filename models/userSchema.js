const mongoose = require('mongoose')


//step 5 create schema
let userSchema=mongoose.Schema(
    {
        name:{
            type:String,
            required:[true,"Name is Required"],
            minLength:[3,"Name must be at least 3 characters"],
            maxLength:[30,"Name must be less than 30 characters"]
        },
        email:{
            type:String,
            required:[true,"Email is Required"],
            unique:[true,"Email already exists"],
        },
        password:{
            type:String,
            required:[true,"Password is Required"],
            minLength:[8,"Password must be at least 6 characters"]    
        
        },
         age:{
            type:Number
        },
        height:
        {
            type:Number
        },
        weight:{
            type:Number
        },
        external_medicine:{
            type:String,
            enum:["Yes","No"]
        },
       
        role:{
            type:String,
            enum:["user","admin"],
            default:"user"
        }


    },{timestamps:true})

// step 6 create user Model

    let userModel= mongoose.model("users",userSchema)


// step 7 export userModel
    module.exports=userModel;