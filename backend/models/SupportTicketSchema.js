import mongoose from "mongoose";

const supportTicketSchema = new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    subject:{
        type:String,
        required:true,
        trim:true,
        
    },
    category:{
        type:String,
        enum:["general","kyc","wallet","technical"],
        default:"general"
    },
    message:{
        type:String,
        required:true,
        trim:true
    },
    status:{
        type:String,
        enum:["open","pending","closed"],
        default:"open"
    },
    priority:{
        type:String,
        enum:["low","medium","high"],
        default:"medium"
    },
    adminReply:{
        type:String,
        default:""
    },
    repliedAt:{
        type:Date
    },
     lastMessage: String,
      lastMessageAt: Date
},{
    timestamps:true
});

export default mongoose.model("SupportTicket",supportTicketSchema);