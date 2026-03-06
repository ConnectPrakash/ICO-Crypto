import mongoose from "mongoose";

const IcoProjectSchema = new mongoose.Schema({
    name:{
        type:String, 
        required:true,
        unique:true
    },
    symbol:{
        type:String, 
        required:true,
        uppercase:true
    },
    totalSupply:{
        type:Number,
        required:true
    },
    remainingSupply:{
        type:Number,
        required:true
    },
    // tokenPrice:{
    //     type:Number,
    //     required:true
    // },
    acceptedCurrency:{
        type:String,
        enum:["BNB","USDT"],
        required:true
    },
    minBuy:{
        type:Number,
        required:true
    },
    maxBuy:{
        type:Number,
        required:true
    },
    // saleStart:{
    //     type:Date,
    //     required:true
    // },
    // saleEnd:{
    //     type:Date,
    //     required:true
    // },
    tokenImage:{
        type:String,
        required:true
    },
    stages:[
        {
            name:String,
            price:Number,
            allocation:Number,
            startDate:Date,
            endDate:Date
        }
    ],
    vesting:{
        enabled:Boolean,
        lockPeriodDays:Number,
        releaseType:{
            type:String,
            enum:["INSTANT",'LINEAR','CLIFF']
        },
        releasePercentPerCycle:Number
    },
    status:{
        type:String,
        enum:["UPCOMING",'LIVE','ENDED','LISTED'],
        default:"UPCOMING"
    },
    createdBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Admin"
    }

},{timestamps:true});

export default mongoose.model("ICOProject",IcoProjectSchema);