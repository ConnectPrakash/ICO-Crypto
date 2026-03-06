import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
    ticketId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"SupportTicket",
        required:true
    },
    senderId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    senderRole:{
        type:String,
        enum:["Admin","User"],
        required:true
    },
    text:String,
    image:String
}, { timestamps: true });

messageSchema.index({ ticketId: 1, createdAt: 1 });

export default mongoose.model("Message",messageSchema);