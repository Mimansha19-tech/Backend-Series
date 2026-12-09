import { asyncHandler } from "../utils/asyncHandler.js";
import { apiErrors } from "../utils/apiErrors.js";
import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "..src/controllers/user.controller.js";
import { ApiResponse } from "..utils/ApiResponse.js";



const registerUser = asyncHandler(async (req, res) => {
    // res.status(500).json({
    //  message:"ok"
    

    // steps of registration
    // 1. get users detail from the frontend
    // 2. validation-not empty
    // 3. check if user exist or not-- usrname,email
    // 4. check for images ,avatar
    // 5. upload on cloudinary
    // 6. create user object--- create entry in the db
    // 7. remove password and refresh token field fom response
    // 8. check for user creation
    // 9. return res

    const { fullName, email, username, password } = req.body
    console.log("email:", email);

    // if (fullName === "") {
       // throw new apiErrors(400,"full name is required")
    // }
    
    if (
        [fullName, email, username, password].some((field) =>field?.trim()==="")
    ) {
        throw new apiErrors(400,"all fields are required")
    }
    const existedUser=User.findOne({
        $or:[{username},{email}]
    })
    if (existedUser) {
        throw new apiErrors(409,"User with email or username already exists")
    }
    const avatarLocalPath = req.files?.avatar[0]?.path;
    const coverImageLocalPath = req.files?.coverImage[0]?.path;
    if (!avatarLocalPath) {
        throw new apiErrors(400,"Avatar file is required")
    }
    const avatar = await uploadOnCloudinary(avatarLocalPath)
    const coverImage = await uploadOnCloudinary(coverImageLocalPath)
    
    if (!avatar) {
        throw new apiErrors(400, "Avatar file is required")
    }

    const user=await User.create({
        fullName,
        avatar: avatar.url,
        coverImage: coverImage?.url || "",
        password,
        email,
        username:username.toLowerCase()
    })
    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )
    if (!createdUser) {
        throw new apiErrors(500,"Something went wrong while registering user")
    }

    return res.status(201).json(
        new ApiResponse(200,createdUser,"User registered successfully")
    )

    })

export {registerUser}