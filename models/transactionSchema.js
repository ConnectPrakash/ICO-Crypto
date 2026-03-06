import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    cryptoSymbol: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      enum: ["deposit", "withdraw", "internal-transfer"],
      required: true,
    },

    amount: {
      type: Number,
      required: true,
    },

    toUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
     fromUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },


    status: {
      type: String,
      default: "completed",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Transaction", transactionSchema);
