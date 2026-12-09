import { asyncHandler } from "../utils/asyncHandler.js";
import { APIError } from "../utils/apiErrors.js";
import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { ApiResponse } from "../utils/ApiResponse.js";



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





    // data points extraction
    const { fullName, email, username, password } = req.body     // console log krke dekho
    console.log("email:", email);

    // if (fullName === "") {
       // throw new apiErrors(400,"full name is required")
    // }
    


    // checking validation that empty list is not there
    if (
        [fullName, email, username, password].some((field) =>field?.trim()==="")
    ) {
        throw new apiErrors(400,"all fields are required")
    }
    const existedUser= await User.findOne({
        $or:[{username},{email}]
    })


    // checking if user is existing or not
    if (existedUser) {
        throw new apiErrors(409,"User with email or username already exists")
    }


    // find local path of avatar 
    const avatarLocalPath = req.files?.avatar[0]?.path;    // isme req.files console log krke dekho
    // isko bs tempo commment kiya hai ye chack krne ko ki agr image path ni hoga then kaise handle krenge  const coverImageLocalPath = req.files?.coverImage[0]?.path;
    

    // ye neeche ke code se ptaa chlta hai ki jb koi cheez naa di ho to kaise check krein
    let coverImageLocalPath;
    if (registerUser.files && Array.isArray(registerUser.files.coverImage) && req.files.coverImage.length > 0) {
        coverImageLocalPath=req.files.coverImage[0].path
    }


    // avatar ni mila then error throw
    if (!avatarLocalPath) {
        throw new apiErrors(400,"Avatar file is required")
    }

    // mil gyaa then cloudinary pr throw kro
    const avatar = await uploadOnCloudinary(avatarLocalPath)
    const coverImage = await uploadOnCloudinary(coverImageLocalPath)
    
    if (!avatar) {
        throw new apiErrors(400, "Avatar file is required")
    }



    // creating object
    const user=await User.create({
        fullName,
        avatar: avatar.url,
        coverImage: coverImage?.url || "",
        password,
        email,
        username:username.toLowerCase()
    })

    // neeche ki cheezein exclude kro
    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )

    // user create ni huaa then error
    if (!createdUser) {
        throw new apiErrors(500,"Something went wrong while registering user")
    }

    return res.status(201).json(
        new ApiResponse(200,createdUser,"User registered successfully")
    )

    })

export {registerUser}