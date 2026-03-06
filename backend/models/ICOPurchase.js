import mongoose from "mongoose";

const ICOPurchaseSchema = new mongoose.Schema({
    userId:{type:mongoose.Schema.Types.ObjectId, ref:"User"},
    projectId:{type:mongoose.Schema.Types.ObjectId, ref:"ICOProject"},
    stageId:{
      type:mongoose.Schema.Types.ObjectId,
      required:true
    },
    paidAmount:Number,
    tokenAmount:Number,

    status:{type:String, enum:["LOCKED","ALLOCATED"]}
},{timestamps:true});

export default mongoose.model("IcoPurchase",ICOPurchaseSchema);