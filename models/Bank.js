import mongoose from "mongoose";

const bankSchema = new mongoose.Schema(
  {
    bankName: { type: String, required: true },
    accountName: { type: String, required: true },
    accountNumber: { type: String, required: true },
    iban: { type: String },
    swift: { type: String },
    branch: { type: String },
    country: { type: String },
    currency: { type: String },
    instructions: { type: String },
    status: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.model("Bank", bankSchema);
