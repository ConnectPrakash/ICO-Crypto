import mongoose from 'mongoose'

const internalTransferSchema = new mongoose.Schema({
    fromUser:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    toUser:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    asset:String,
    amount:Number,
    status:{
        type:String,
        default:"completed"
    },

},{timestamps:true});

export default mongoose.model("InternalTransfer",internalTransferSchema);