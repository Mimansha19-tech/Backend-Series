import { asyncHandler } from "../utils/asyncHandler.js";
import { APIError } from "../utils/apiErrors.js";
import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import jwt from jasonwebtokens


const generateAccessAndRefreshToken = async (userId)=>{
    try {
        const user = await User.findById(userId)
        const accessToken = user.generateAccessAndRefreshToken()
        const refreshToken = user.generateAccessAndRefreshToken()
        
        user.refreshToken = refreshToken
        await user.save({ validateBeforeSave: false })
        return {accessToken,refreshToken}
        
    } catch (error) {
        throw new APIError(500,"Something went wrong while  generating refresh and access token")
    }
}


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
        [fullName, email, username, password].some((field) => field?.trim() === "")
    ) {
        throw new APIError(400, "all fields are required")
    }
    const existedUser = await User.findOne({
        $or: [{ username }, { email }]
    })


    // checking if user is existing or not
    if (existedUser) {
        throw new APIError(409, "User with email or username already exists")
    }


    // find local path of avatar 
    const avatarLocalPath = req.files?.avatar?.[0]?.path;    // isme req.files console log krke dekho
    // isko bs tempo commment kiya hai ye chack krne ko ki agr image path ni hoga then kaise handle krenge  const coverImageLocalPath = req.files?.coverImage[0]?.path;
    

    // ye neeche ke code se ptaa chlta hai ki jb koi cheez naa di ho to kaise check krein
    let coverImageLocalPath;
    if (req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length > 0) {
        coverImageLocalPath = req.files.coverImage[0].path
    }


    // avatar ni mila then error throw
    if (!avatarLocalPath) {
        throw new APIError(400, "Avatar file is required")
    }

    // mil gyaa then cloudinary pr throw kro
    const avatar = await uploadOnCloudinary(avatarLocalPath)
    const coverImage = coverImageLocalPath ? await uploadOnCloudinary(coverImageLocalPath) : null
    
    if (!avatar) {
        throw new APIError(400, "Avatar file is required")
    }



    // creating object
    const user = await User.create({
        fullName,
        avatar: avatar.url,
        coverImage: coverImage?.url || "",
        password,
        email,
        username: username.toLowerCase()
    })

    // neeche ki cheezein exclude kro
    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )

    // user create ni huaa then error
    if (!createdUser) {
        throw new APIError(500, "Something went wrong while registering user")
    }

    return res.status(201).json(
        new ApiResponse(200, createdUser, "User registered successfully")
    )
})

    const loginUser = asyncHandler(async (req, res) => { 
        // BTS of login page                           || req body->data 
        // 1. get input such as username,email and password from the user    || username or email   
        // 2. generate access token                                          3. find the user
        // 3. validate access token from the database                        4. password check
        // 4 check if password matches or not , username,email match          5. access and refresh token
        // 5. if true then generate refresh token                             6.send cookies
        // 6. false then either something is wrong forgot password            7. req send
        // 7. create new password: ask for gmail or phone number
        // 8. verify with sending otp and ask to input new password
        const { email, password, username } = req.body
        if (!(username || email)) {
            throw new APIError(400, "username or password is required")
        }


        const user=await User.findOne({
            $or:[{username},{email}]
        })
        if (!user) {
            throw new APIError(404,"User doesnt exist ")
        }
        const isPasswordValid= await user.isPasswordCorrect(password)
        if (!isPasswordValid) {
            throw new APIError(401,"Invalid user credentials")
        }


        const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id)

        const loggedInUser = await User.findById(user._id).select("-password -refreshToken")

        const options = {
            httpOnly: true,
            secure:true
        }
        return res.status(200).cookie("accessToken", accessToken, options).cookie("refreshToken", refreshToken, options)
            .json(
                new ApiResponse(
                    200,
                    {
                        user:loggedInUser,accessToken,refreshToken
                    },
                    "User logged in Succesfully"
            )
        )


        
        

        
        
    })

    
const logoutUser = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: {
                refreshToken:undefined
            }
        },
        {
            new:true
        }
    )
    const options = {
        httpOnly: true,
        secure: true
    }
    return res.status(200).clearCookie("accessToken", options).clearCookie("refreshToken", options).json(new ApiResponse(200, {},"User logged Out"))

})

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken
    
    if (!incomingRefreshToken) {
        throw new APIError(401, "Unauthorized request")
    }
    try {
        const decodedToken=jwt.verify(
    
            // verification
            incomingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        )
        const user = await User.findById(decodedToken?._id)
        
        if (!user) {
            throw new APIError(401, "Invalid Refresh Token")
        }
        if (incomingRefreshToken !== user?.refreshToken) {
            throw new APIError(401, "Refresh token is expired or used")
        }
    
        const options = {
            httpOnly: true,
            secure:true
        }
    
        const { accessToken, newRefreshToken }=await generateAccessAndRefreshToken(user_id)
        return res
            .status(200)
            .cookie("accessToken", accessToken, options)
            .cookie("refreshToken", newRefreshToken, options)
            .json(
                new ApiResponse(
                    200,
                    { accessToken, newRefreshToken },
                    "Access token refreshed"
                )
            )
    } catch (error) {
        throw new APIError(401,error?.message || "Invalid refresh token") 
    }

})

export { registerUser, loginUser, logoutUser, refreshAccessToken }