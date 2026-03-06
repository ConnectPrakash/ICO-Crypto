// controllers/withdrawController.js

import mongoose from "mongoose";
import Deposit from "../models/Deposit.js";
import Withdraw from "../models/Withdraw.js";
import userWalletSchema from "../models/userWalletSchema.js";
import transactionSchema from "../models/transactionSchema.js";


export const createWithdraw = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const userId = req.user.id;
    const { symbol, amount } = req.body;

    if (!symbol || !amount ) {
      return res.status(400).json({ message: "Symbol, amount, and address are required" });
    }

    let withdrawAmount = Number(amount);
    if (isNaN(withdrawAmount) || withdrawAmount <= 0) {
      return res.status(400).json({ message: "Invalid withdraw amount" });
    }

    /* =====================================
       1️⃣ GET ALL COMPLETED DEPOSITS
    ===================================== */
    const deposits = await Deposit.find({
      user: userId,
      symbol,
      status: "completed",
      amount: { $gt: 0 }
    })
      .sort({ createdAt: 1 }) // oldest first (FIFO)
      .session(session);

    if (!deposits.length) {
      await session.abortTransaction();
      return res.status(400).json({ message: "No balance available" });
    }

    /* =====================================
       2️⃣ CALCULATE TOTAL BALANCE
    ===================================== */
    const totalBalance = deposits.reduce((sum, d) => sum + d.amount, 0);
    if (withdrawAmount > totalBalance) {
      await session.abortTransaction();
      return res.status(400).json({ message: "Insufficient balance" });
    }

    /* =====================================
       3️⃣ DEDUCT FROM DEPOSITS (FIFO)
    ===================================== */
    let remaining = withdrawAmount;
    for (let deposit of deposits) {
      if (remaining <= 0) break;

      if (deposit.amount >= remaining) {
        deposit.amount -= remaining;
        remaining = 0;
      } else {
        remaining -= deposit.amount;
        deposit.amount = 0;
      }

      await deposit.save({ session });
    }

    /* =====================================
       4️⃣ CREATE WITHDRAW DOCUMENT
    ===================================== */
    const newWithdraw = await Withdraw.create(
      [
        {
          user: userId,
          symbol,
          amount: withdrawAmount,
        
          status: "completed" // ✅ always completed
        }
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    res.status(200).json({
      message: "Withdraw successful",
      remainingBalance: totalBalance - withdrawAmount,
      withdraw: newWithdraw[0] // return the created withdraw
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Withdraw error:", error);
    res.status(500).json({ message: "Server error" });
  }
};


export const adminCreateWithdraw = async (req, res) => {

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { userId } = req.params;
    const { symbol, amount } = req.body;

    if (!symbol || !amount) {
      throw new Error("Symbol and amount are required");
    }

    const withdrawAmount = Number(amount);

    if (isNaN(withdrawAmount) ) {
      throw new Error("Invalid withdraw amount");
    }

    /* =====================================
       1️⃣ FIND USER WALLET
    ===================================== */
    const wallet = await userWalletSchema.findOne({
      user: userId,
      cryptoSymbol: symbol,
    }).session(session);

    if (!wallet) {
      throw new Error("Wallet not found");
    }

    if (wallet.balance < withdrawAmount) {
      throw new Error("Insufficient balance");
    }

    /* =====================================
       2️⃣ DEDUCT BALANCE
    ===================================== */
    wallet.balance -= withdrawAmount;
    await wallet.save({ session });

    /* =====================================
       3️⃣ CREATE TRANSACTION RECORD
    ===================================== */
    await transactionSchema.create(
      [
        {
          user: userId,
          cryptoSymbol: symbol,
          type: "withdraw",
          amount: -withdrawAmount,
          status: "completed",
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    res.status(200).json({
      message: "Withdraw successful",
      remainingBalance: wallet.balance,
    });

  } catch (error) {

    await session.abortTransaction();
    session.endSession();

    console.error("Withdraw error:", error);
    res.status(400).json({ message: error.message });
  }
};

export const getWithdraw = async (req, res) => {
  try {
    // console.log("getWithdraw",userId);
    // Fetch only withdraw transactions
    const withdrawals = await transactionSchema.find({
     
      type: "withdraw",
    }).populate("user",).sort({ createdAt: -1 });

    console.log("withdraws",withdrawals)

    res.status(200).json({
      success: true,
      count: withdrawals.length,
      data: withdrawals,
    });

  } catch (error) {
    console.error("Get Withdrawals Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while fetching withdrawals.",
    });
  }
};

