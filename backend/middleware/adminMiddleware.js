import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import dotenv from 'dotenv'
dotenv.config();

const adminAuth = async(req,res,next) =>{
    try {
        
       const authHeader = req.headers.authorization;
       console.log("adminAuth",authHeader);

       if(!authHeader || !authHeader.startsWith("Bearer ")){
        return res.status(401).json({message:"No Token provided"});
       }

       const token = authHeader.split(" ")[1];
     console.log("token",token);

       const decoded = jwt.verify(token,process.env.JWT_SECRET);
        
       console.log("decoded",decoded);
    //    const admin = await Admin.findById(decoded.id);
        
    //    if(!admin || admin.role !== "ADMIN"){
    //     return res.status(403).json({message:"Admin access denied"});
    //    }

       req.admin = decoded;

       next();

    } catch (error) {
        return res.status(401).json({message:"Invalid or expired token"});
    }
}

export default adminAuth;