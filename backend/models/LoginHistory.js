import mongoose from "mongoose";

const loginHistorySchema = new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        index:true
    },
    ipAddress:String,
    userAgent:String,
    device:String,
    os:String,
    browser:String,
    location:{
        country:String,
        city:String
    },
    loggedAt:{
        type:Date,
        default:Date.now
    },
    success:{
        type:Boolean,
        default:true
    }
});

export default mongoose.model("LoginHistory",loginHistorySchema);