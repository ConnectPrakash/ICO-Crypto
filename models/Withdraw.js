// models/Withdraw.js
import mongoose from "mongoose";

const withdrawSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    symbol: {
      type: String,
      required: true
    },
    amount: {
      type: Number,
      required: true
    },
    address: {
      type: String,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected","completed"],
      default: "pending"
    }
  },
  { timestamps: true }
);

export default mongoose.model("Withdraw", withdrawSchema);
