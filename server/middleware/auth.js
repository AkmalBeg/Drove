import jwt from "jsonwebtoken"
import User from "../models/User.js"

//authenticate user protection middleware

export const protect =async(req,res,next)=>{   
const token = req.cookies?.token;

if(!token){
    return res.status(401).json({success:false,message:"not authorized, no token"});
}
try{
    const decoded=jwt.verify(token,process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
     if (!user) {
            return res.status(401).json .json({ success: false, message: "not authorized, user not found" })
        }
        req.user = user;
        next();
    }catch(err){
        res.status(401).json({error:" token invalid or not authorized, token failed"});
    }
}