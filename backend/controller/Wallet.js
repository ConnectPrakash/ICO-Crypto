import userWalletSchema from "../models/userWalletSchema.js ";

export const getUserAllBalances = async (req, res) => {
  try {
    const { userId } = req.params;

    console.log("Fetching balances for:", userId);

    const wallets = await userWalletSchema.find({ user: userId })
      .sort({ cryptoSymbol: 1 });

    if (!wallets.length) {
      return res.status(404).json({
        success: false,
        message: "No wallets found for this user",
      });
    }

    res.status(200).json({
      success: true,
      totalAssets: wallets.length,
      data: wallets,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};