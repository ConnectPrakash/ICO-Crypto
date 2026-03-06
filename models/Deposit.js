import mongoose from "mongoose";

const depositSchema = new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
        index:true
    },
    cryptoId:{
      type: String, 
      required: true,
    },
    cryptoName:{
        type:String,
        required:true
    },
   
    network:{
        type:String,
        default:""
    },
    enabled:{
        type:Boolean,
        default:true
    },
    symbol:{
        type:String,
        required:true,
        uppercase:true
    },
    image:{
        type:String
    },
    amount:{
        type:Number,
        // required:true,
        min:0
    },
    price:{
        type:Number,
        // required:true
    },
    totalValue:{
        type:Number,
        // required:true
    },
      minDeposit:{
        type:Number,
        default:0
    },
    status:{
        type:String,
        enum:["pending","completed","failed"],
        default:"pending",
        index:true
    }

},{timestamps:true});

export default mongoose.model("Deposit",depositSchema);