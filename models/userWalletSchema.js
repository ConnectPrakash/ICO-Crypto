import mongoose from "mongoose";

const userWalletSchema = new mongoose.Schema(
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

    cryptoName: {
      type: String,
    },

    image: {
      type: String,
    },

    balance: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

userWalletSchema.index({ user: 1, cryptoSymbol: 1 }, { unique: true });

export default mongoose.model("UserWallet", userWalletSchema);
