import Deposit from "../models/Deposit.js";
import ICOProject from "../models/ICOProject.js";
import ICOPurchase from "../models/ICOPurchase.js";
import UserTokenWalletSchema from "../models/UserTokenWalletSchema.js";
import Vesting from "../models/Vesting.js";
import mongoose from "mongoose";
import axios from 'axios'
import userWalletSchema from "../models/userWalletSchema.js";


export const buyIcoToken = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { projectId, amount, cryptoId, cryptoSymbol, stageId } = req.body;
    console.log("buyIcoToken",projectId, amount, cryptoId, cryptoSymbol, stageId);

    const userId = req.user.id;

    if (!amount || !cryptoId || !projectId || !stageId) {
      return res.status(400).json({ message: "Missing data" });
    }

    const project = await ICOProject.findById(projectId).session(session);
    if (!project) {
      return res.status(404).json({ message: "ICO not found" });
    }

    const stage = project.stages.find(
      s => s._id.toString() === stageId.toString()
    );

    if (!stage) {
      return res.status(400).json({ message: "Invalid stage" });
    }

    const now = new Date();
    if (now < stage.startDate || now > stage.endDate) {
      return res.status(400).json({ message: "ICO not active" });
    }

    if (amount < project.minBuy || amount > project.maxBuy) {
      return res.status(400).json({ message: "Invalid buy amount" });
    }
   const lowerCryptoId = cryptoId.toLowerCase();
    const priceRes = await axios.get(
      "https://api.coingecko.com/api/v3/simple/price",
      {
        params: {
          ids: lowerCryptoId,
          vs_currencies: "usd"
        }
      }
    );

    console.log("priceRes",priceRes)
    const cryptoPrice =
      priceRes?.data?.[cryptoId.toLowerCase()]?.usd;

    if (!cryptoPrice) {
      return res.status(400).json({ message: "Price fetch failed" });
    }

    const debitedCrypto = amount / cryptoPrice;

    // 🔥 Atomic wallet deduction
    const wallet = await userWalletSchema.findOneAndUpdate(
      {
        user: userId,
        cryptoSymbol: cryptoSymbol,
        balance: { $gte: debitedCrypto }
      },
      {
        $inc: { balance: -debitedCrypto }
      },
      {
        new: true,
        session
      }
    );

    if (!wallet) {
      return res.status(400).json({ message: "Insufficient balance" });
    }

    const tokens = amount / stage.price;

    if (tokens > project.remainingSupply) {
      return res.status(400).json({ message: "Not enough tokens left" });
    }

    project.remainingSupply -= tokens;
    await project.save({ session });

    const hasVesting =
      project.vesting &&
      project.vesting.releaseType &&
      project.vesting.releaseType !== "INSTANT";

    const status = hasVesting ? "LOCKED" : "ALLOCATED";

    const purchase = await ICOPurchase.create(
      [{
        userId,
        projectId,
        stageId,
        paidAmount: amount,
        tokenAmount: tokens,
        status
      }],
      { session }
    );

    await UserTokenWalletSchema.findOneAndUpdate(
      { userId, projectId },
      {
        $inc: {
          totalTokens: tokens,
          ...(hasVesting
            ? { lockedTokens: tokens }
            : { availableTokens: tokens })
        }
      },
      { upsert: true, new: true, session }
    );

    if (hasVesting) {
      const lockEnd = new Date();
      lockEnd.setDate(
        lockEnd.getDate() + (project.vesting.lockPeriodDays || 0)
      );

      await Vesting.create(
        [{
          userId,
          projectId,
          purchaseId: purchase[0]._id,
          totalTokens: tokens,
          releasedTokens: 0,
          percentagePerRelease:
            project.vesting.releasePercentPerCycle || 100,
          intervalDays: project.vesting.lockPeriodDays || 30,
          nextReleaseAt: lockEnd,
          status: "PENDING"
        }],
        { session }
      );
    }

    await session.commitTransaction();
    session.endSession();

    res.json({
      success: true,
      message: hasVesting
        ? "Tokens purchased (locked)"
        : "Tokens purchased successfully"
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    console.error("Buy ICO error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};


export const getIcoPurchases = async (req, res) => {
    try {
        const userId = req.user.id;

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        /* ---------------- PAGINATED ORDERS ---------------- */
        const orders = await ICOPurchase.find({ userId })
            .populate("projectId", "name symbol")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalOrders = await ICOPurchase.countDocuments({ userId });

        /* ---------------- SUMMARY (GLOBAL) ---------------- */
        const summaryAgg = await ICOPurchase.aggregate([
            {
                $match: {
                    userId: new mongoose.Types.ObjectId(userId)
                }
            },
            {
                $group: {
                    _id: "$status",
                    totalTokens: { $sum: "$tokenAmount" },
                    totalAmount: { $sum: "$paidAmount" }
                }
            }
        ]);

        const summary = {
            lockedTokens: 0,
            lockedAmount: 0,
            allocatedTokens: 0,
            allocatedAmount: 0
        };

        summaryAgg.forEach(item => {
            if (item._id === "LOCKED") {
                summary.lockedTokens = item.totalTokens;
                summary.lockedAmount = item.totalAmount;
            }
            if (item._id === "ALLOCATED") {
                summary.allocatedTokens = item.totalTokens;
                summary.allocatedAmount = item.totalAmount;
            }
        });

        res.json({
            orders,
            summary,
            pagination: {
                page,
                limit,
                totalPages: Math.ceil(totalOrders / limit),
                totalOrders
            }
        });

    } catch (error) {
        console.error("getIcoPurchases error", error);
        res.status(500).json({ message: "Server error" });
    }
};

export const getIcoAllPurchases = async(req,res) =>{
    try {
        const data = await ICOPurchase.find().populate("userId").populate("projectId").sort({createdAt:-1});
        res.json(data);
    } catch (error) {
        console.error("getIcoPurchases error", error);
        res.status(500).json({ message: "Server error" });
    }
}