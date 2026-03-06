// models/Wallet.js
import mongoose from "mongoose";

const walletSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  symbol: String,
  balance: {
    type: Number,
    default: 0
  },
  referralBalance:{
    type:Number,
    default:0
  }
});

export default mongoose.model("Wallet", walletSchema);
