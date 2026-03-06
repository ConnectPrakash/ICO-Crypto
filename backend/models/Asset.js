import mongoose from "mongoose";


const assetSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    symbol:{
        type:String,
        required:true,
        uppercase:true,
        unique:true
    },
    type:{
        type:String,
        enum:["crypto","fiat"],
        required:true
    },
    network:{
        type:String,
        default:""
    },
    minDeposit:{
        type:Number,
        default:0
    },
    enabled:{
        type:Boolean,
        default:true
    },
    image:{
        type:String
    }

},{timestamps:true});

export default mongoose.model("Asset",assetSchema);