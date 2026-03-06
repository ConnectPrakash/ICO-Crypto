import mongoose from "mongoose";
import User from "../models/User.js";
import userWalletSchema from "../models/userWalletSchema.js";
import transactionSchema from "../models/transactionSchema.js";


export const internalTransfer = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const senderId = req.user.id;
      let { toUserInput, cryptoSymbol, amount } = req.body;

      console.log("req.body", req.body, senderId);

      /* ===============================
         VALIDATION
      ================================ */
      if (!cryptoSymbol || !amount || !toUserInput) {
        throw new Error("Missing required fields");
      }

      const transferAmount = Number(amount);
      if (isNaN(transferAmount) || transferAmount <= 0) {
        throw new Error("Invalid transfer amount");
      }

      cryptoSymbol = cryptoSymbol.trim().toUpperCase();
      toUserInput = toUserInput.trim();

      /* ===============================
         FIND RECEIVER BY EMAIL OR USER ID
      ================================ */
      let receiver;
      if (toUserInput.includes("@")) {
        // Treat as email
        receiver = await User.findOne({ email: toUserInput.toLowerCase() }).session(session);
      } else {
        // Treat as user ID
        if (!mongoose.Types.ObjectId.isValid(toUserInput)) {
          throw new Error("Invalid recipient user ID");
        }
        receiver = await User.findById(toUserInput).session(session);
      }

      if (!receiver) throw new Error("Receiver not found");

      if (receiver._id.toString() === senderId.toString()) {
        throw new Error("You cannot transfer to yourself");
      }

      /* ===============================
         ATOMIC BALANCE DEDUCTION
      ================================ */
      const senderWallet = await userWalletSchema.findOneAndUpdate(
        { user: senderId, cryptoSymbol, balance: { $gte: transferAmount } },
        { $inc: { balance: -transferAmount } },
        { new: true, session }
      );

      if (!senderWallet) throw new Error("Insufficient balance");

      /* ===============================
         CREDIT RECEIVER
      ================================ */
      await userWalletSchema.findOneAndUpdate(
        { user: receiver._id, cryptoSymbol },
        { $inc: { balance: transferAmount } },
        { new: true, upsert: true, session, setDefaultsOnInsert: true }
      );

      /* ===============================
         CREATE TRANSACTION RECORDS
      ================================ */
      const referenceId = new mongoose.Types.ObjectId();

      await transactionSchema.insertMany(
        [
          {
            user: senderId,
            cryptoSymbol,
            type: "internal-transfer",
            amount: -transferAmount,
            status: "completed",
            referenceId,
            toUser: receiver._id,
            fromUser: senderId,
          },
          {
            user: receiver._id,
            cryptoSymbol,
            type: "internal-transfer",
            amount: transferAmount,
            status: "completed",
            referenceId,
            toUser: receiver._id,
            fromUser: senderId,
          },
        ],
        { session }
      );
    });

    session.endSession();

    return res.status(200).json({
      success: true,
      message: "Transfer successful",
    });

  } catch (error) {
    session.endSession();
    console.error("Internal Transfer Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Transfer failed",
    });
  }
};


export const getInternalTransfer = async(req,res) => {
  try {
      const data = await transactionSchema.find({
        type:"internal-transfer"
      }).populate("fromUser").populate("toUser")

      res.json(data);

  } catch (error) {
     console.error("get Internal Transfer Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "get Internal Transfer failed",
    });
  }
}
