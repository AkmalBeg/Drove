import User from "../models/User.js";
import jwt from "jsonwebtoken";

//jwt token generation and responce cookie
export const sendTokenResponse= (userId,res,statusCode=200,extraData={})=>{

const token = jwt.sign({id:userId},process.env.JWT_SECRET,{expiresIn:'7d'});

const isproduction=process.env.NODE_ENV==='production';
res.status(statusCode).cookie('token',token,{
    httpOnly:true,
    secure:isproduction,
    sameSite:isproduction?'none':'lax',
    maxAge:7*24*60*60*1000
}).json({
    success:true,
    token,
    ...extraData
});
}
//register user
//post /api/auth/register
export const registerUser = async (req,res)=>{
try{
const {name,email,password}=req.body;
email = email?.trim().toLowerCase();
if(!name.trim()|| !email.trim() || !password){
    return res.status(400).json({message: "Please fill all fields"});
}
const userExists= await User.findOne({email});
if(userExists){
    return res.status(400).json({message: "User already exists"});
}

const salt= await bcrypt.genSalt(10);
const hashedPassword= await bcrypt.hash(password,salt);

const storagelimit=Number(process.env.STORAGE_LIMIT);
const newUser=await User.create({
    name,
    email,
    password:hashedPassword,
    storageLimit:storagelimit
})

return sendTokenResponse(newUser._id,res,201,{message:"User registered successfully"});
}catch(err){
    res.status(500).json({error:err.message});
}
}
//login user
//post /api/auth/login
export const loginUser = async (req,res)=>{
    try{
const {email,password}=req.body;
email = email?.trim().toLowerCase();
if(!email.trim() || !password){
    return res.status(400).json({message: "email and password are required"});
}
const user= await User.findOne({email});
if(user){
    const isMatch = await bcrypt.compare(password,user.password);
    if(isMatch){
        delete user.password;
        return sendTokenResponse(user._id,res,200,{message:"User logged in successfully"});
    }
}
return res.status(401).json({message:"Invalid email or password"});
}
catch(err){
    res.status(500).json({error:err.message});
}
}

//logout user& clear cookie
//post /api/auth/logout
export const logoutUser= async (_req,res)=>{
    try{
        const isproduction=process.env.NODE_ENV==='production';
        res.clearCookie('token',{
            httpOnly:true,
            secure:isproduction,
            sameSite:isproduction?'none':'lax',
        }).json({success:true,message:"User logged out successfully"});

    }catch(err){
        res.status(500).json({error:err.message});
    }
}

//get user & profile info
//post /api/auth/me
export const getme= async (req,res)=>{
try{

    res.status(200).json({success:true,user:req.user});
}catch(err){
    res.status(500).json({error:err.message});
}
}