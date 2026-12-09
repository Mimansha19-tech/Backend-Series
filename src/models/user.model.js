import mongoose, { Schema } from "mongoose";
import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"
const userSchema = new Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        index:true                 // database ke under searching ke liye
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    fullname: {
        type: String,
        required: true,
        trim: true,
        index: true                 // database ke under searching ke liye
    },
    avatar: {
        type: String,              // cloudinary ka url use krenge
        required: true,
    },
    coverImage: {
        type:String,   // cloudinary url
    },
    watchHistory: [
        {
            type: Schema.Types.ObjectId,
            ref:"Video"
        }
    ],
    password: {
        type: String,
        required: [true, 'Password is required']
    },
    refreshToken: {
        type:String,
    }

},
    { timestamps: true })

userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next();
    this.password = await bcrypt.hash(this.password, 10)  // jb password field bhejo tabbi next run kraao ,data encrypt kraao
    next()                     
    })


userSchema.methods.isPasswordCorrect = async function 
    (password) {
   return await bcrypt.compare(password,this.password)
}
userSchema.methods.generateAccessToken = function () {

    // this is how tokens get genearted
    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
            username: this.username,
            fullName:this.fullName
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY
        }
    )
}
userSchema.methods.generateRefreshToken = function () {
    // isme info km hota hai due to its recurring refreshment
    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
            username: this.username,
            fullName: this.fullName
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY
        }
    )
}
    
export const User=mongoose.model("User",userSchema)