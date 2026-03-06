import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    userName: { type: String, required: true },
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    profileImage: { type: String },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    role: {
        type: String,
        default: "user"
    },
    twoFactorEnabled: {
        type: Boolean,
        default: false
    },
    
    twoFactorSecret: {
        type: String
    },
    
    twoFactorTempSecret: {
    type: String,
    select: false
  },
  antiPhishingCode:{
    type:String
  },
  referralCode:{
    type:String,
    unique:true
  },
  sponsor:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"User",
    default:null
  },
  referredUsers:[
    {
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    }
  ],
  signupBonusGiven: {
  type: Boolean,
  default: false
}


}, { timestamps: true });

export default mongoose.model("User", userSchema);