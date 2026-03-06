import mongoose from "mongoose";

const VestingSchema = new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    projectId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"ICOProject",
        required:true
    },
    purchaseId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"ICOPurchase",
        required:true
    },
    
   
    totalTokens:Number,
    releasedTokens:{type:Number,default:0},
    percentagePerRelease:{
        type:Number,
        required:true
    },
    intervalDays:{
        type:Number,
        required:true
    },
    nextReleaseAt:Date,
    status:{
        type:String,
        enum:["PENDING",'RELEASED','COMPLETED'],
        default:"PENDING"
    }
},{timestamps:true});

VestingSchema.index({ status: 1, nextReleaseAt: 1 });

export default mongoose.model("Vesting",VestingSchema);