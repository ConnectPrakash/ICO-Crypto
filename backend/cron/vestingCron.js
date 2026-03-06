import cron from 'node-cron';
import mongoose from 'mongoose';
import Vesting from '../models/Vesting.js';
import ICOPurchase from '../models/ICOPurchase.js';
import UserTokenWalletSchema from '../models/UserTokenWalletSchema.js';

cron.schedule("* * * * *", async () => {
  console.log("Running vesting release job...");

  const now = new Date();

  const vestings = await Vesting.find({
    status: { $ne: "COMPLETED" },
    nextReleaseAt: { $lte: now }
  });

  console.log("vestings",vestings)
  for (let vesting of vestings) {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const remainingTokens = vesting.totalTokens - vesting.releasedTokens;

      if (remainingTokens <= 0) {
        vesting.status = "COMPLETED";
        vesting.nextReleaseAt = null;
        await vesting.save({ session });
        await session.commitTransaction();
        continue;
      }

      // 🔢 Calculate release amount using new percentagePerRelease
      let releaseAmount = (vesting.totalTokens * vesting.percentagePerRelease) / 100;
      releaseAmount = Math.min(releaseAmount, remainingTokens);

      // 🧾 Update vesting released tokens
      vesting.releasedTokens += releaseAmount;

      if (vesting.releasedTokens >= vesting.totalTokens) {
        vesting.releasedTokens = vesting.totalTokens;
        vesting.status = "COMPLETED";
        vesting.nextReleaseAt = null;
      } else {
        vesting.status = "RELEASED";
        // Use intervalDays instead of hardcoded month
        const nextRelease = new Date(vesting.nextReleaseAt);
        nextRelease.setDate(nextRelease.getDate() + (vesting.intervalDays || 30));
        vesting.nextReleaseAt = nextRelease;
      }

      await vesting.save({ session });

      // 💰 Credit user wallet
      await UserTokenWalletSchema.findOneAndUpdate(
        {
          userId: vesting.userId,
          projectId: vesting.projectId
        },
        {
          $inc: {
            availableTokens: releaseAmount,
            lockedTokens: -releaseAmount
          }
        },
        { session, upsert: true }
      );

      // 📦 Update purchase if fully released
      if (vesting.status === "COMPLETED") {
        await ICOPurchase.findByIdAndUpdate(
          vesting.purchaseId,
          { status: "ALLOCATED" },
          { session }
        );
      }

      await session.commitTransaction();
      console.log(`Released ${releaseAmount} tokens for vesting ${vesting._id}`);
    } catch (err) {
      await session.abortTransaction();
      console.error("Vesting cron error:", err);
    } finally {
      session.endSession();
    }
  }
});
