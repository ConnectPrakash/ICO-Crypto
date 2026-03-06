import UserTokenWalletSchema from "../models/UserTokenWalletSchema.js";


export const getMyTokenWallet = async(req,res) =>{
    try {
        const userId = req.user.id;

        const wallets = await UserTokenWalletSchema.find({userId})
        .populate("projectId").sort({createdAt:-1});

        res.json(wallets);
    } catch (error) {
        console.error("Get Wallet error:",error);
        res.status(500).json({message:"Server error"});
    }
}