import mongoose from "mongoose";
import Deposit from "../models/Deposit.js";
import Asset from "../models/Asset.js";
import axios from 'axios'
import userWalletSchema from "../models/userWalletSchema.js";
import transactionSchema from "../models/transactionSchema.js";

export const createDeposit = async(req,res) => {
    try {

        console.log("createDeposit",req.body);
        const userId = req.user.id;

        const {
            cryptoId,
            cryptoName,
            symbol,
            image,
            amount,
         
        } = req.body;

        if(!amount || amount <= 0){
            return res.status(400).json({message:"Invalid amount"});
        }

        

        // const totalValue = Number(amount) * price;

        const deposit = await Deposit.create({
            user: userId,
            cryptoId,
            cryptoName,
            symbol,
            image,
            amount,
            
            // price,
            // totalValue,
            status:"completed"
        });

        res.status(201).json({
            message:"Deposit created Successfully",
            deposit
        })
    } catch (error) {
        console.error(error);
        res.status(500).json({message:"Deposit failed"})
    }
}


export const adminCreateDeposit = async (req, res) => {

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { userId } = req.params;

    const {
      cryptoName,
      symbol,
      image,
      amount,
    } = req.body;

    if (!amount || amount <= 0) {
      throw new Error("Invalid amount");
    }

    let wallet = await userWalletSchema.findOne({
      user: userId,
      cryptoSymbol: symbol,
    }).session(session);

    if (!wallet) {
      wallet = await userWalletSchema.create(
        [
          {
            user: userId,
            cryptoSymbol: symbol,
            cryptoName,
            image,
            balance: 0,
          },
        ],
        { session }
      );

      wallet = wallet[0];
    }

    // update balance
    wallet.balance += Number(amount);
    await wallet.save({ session });

    // create transaction record
    await transactionSchema.create(
      [
        {
          user: userId,
          cryptoSymbol: symbol,
          type: "deposit",
          amount: Number(amount),
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      message: "Deposit created successfully",
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// export const getMyDeposits = async(req,res) =>{
//     const page = Number(req.query.page) || 1;
//     const limit = Number(req.query.limit) || 10;
//     const skip = (page - 1) * limit;

//     const deposits = await Deposit.find({user:req.user.id})
//     .sort({createdAt:-1})
//     .skip(skip)
//     .limit(limit);

//     const total = await Document.countDocuments({ user:req.user.id});

//     res.json({
//         deposits,
//         total,
//         page,
//         pages:Math.ceil(total / limit)
//     })
// }

export const getMyDeposits = async (req,res) =>{
    try {
        console.log("getMyDeposits",req.user.id);
        const deposits = await Deposit.find({user:req.user.id}).sort({createdAt:-1});
        res.json(deposits);
    } catch (error) {
        res.status(500).json({message:error.message});
    }
}

export const getDeposit = async(req,res) =>{
    try {
        const {symbol} = req.params;
        // console.log("getCrypto",symbol);

        const deposits = await Deposit.find({symbol:symbol});
        console.log("after find",deposits);

    } catch (error) {
        res.status(500).json({message:error.message});
    }
}

export const getUserDeposits = async (req,res) =>{
    try {
        console.log("getUserDeposits",req.params.userId);
        const deposits = await Deposit.find({user:req.params.userId}).sort({createdAt:-1});
        res.json(deposits);
        
    } catch (error) {
        res.status(500).json({message:error.message});
    }
}

export const getAllDeposits = async(req,res) =>{

   console.log("entry");
    const deposits = await transactionSchema.find({type:"deposit"})
    .populate("user","email fullName")
    .sort({createdAt:-1});

    res.json(deposits);
}

export const getPortfolio = async(req,res) => {
    // console.log("getPortfolio",req.user.id)
    const portfolio = await Deposit.aggregate([
        {
            $match:{
                user:new mongoose.Types.ObjectId(req.user.id),
                status:"completed"
            }
        },
        {
            $group:{
                _id:"$cryptoId",
                cryptoName:{$first:"$cryptoName"},
                symbol:{$first:"$symbol"},
                image:{$first:"$image"},
                totalAmount:{$sum:"$amount"},
                investedValue:{$sum:"$totalValue"}
            }
        }
    ]);

    console.log("getPortfolio",portfolio);

    res.json(portfolio);
}

export const createDepositAddress = async (req, res) => {
  try {
    const { assetId } = req.body;
    const userId = req.user.id;

    const asset = await Asset.findById(assetId);

    if (!asset) {
      return res.status(404).json({ message: "Asset not found" });
    }

    // Check existing deposit address
    const existing = await Deposit.findOne({
      user: userId,
      asset: assetId,
    });

    if (existing) {
      return res.json({ address: existing.address });
    }

    let address = "";
    let xpub = process.env.ETH_XPUB;

    // ✅ If XPUB does not exist → create wallet
    if (!xpub && asset.network === "ERC20") {
      const walletResponse = await axios.get(
        "https://api.tatum.io/v3/ethereum/wallet",
        {
          headers: { "x-api-key": process.env.TATUM_API_KEY },
        }
      );

      console.log("SAVE THIS MNEMONIC SAFELY:");
      console.log(walletResponse.data.mnemonic);

      xpub = walletResponse.data.xpub;

      console.log("Your XPUB:", xpub);

      // ⚠️ In real production save xpub in DB or .env manually
    }

    if (asset.network.toUpperCase().includes("ERC"))
 {
      const response = await axios.get(
        `https://api.tatum.io/v3/ethereum/address/${xpub}/0`,
        {
          headers: { "x-api-key": process.env.TATUM_API_KEY },
        }
      );

      address = response.data.address;
    }

    if (!address) {
      return res.status(400).json({ message: "Unsupported network" });
    }

    await Deposit.create({
      user: userId,
      asset: assetId,
      address,
    });

    res.json({ address });

  } catch (error) {
    console.log("Tatum Error:", error.response?.data || error.message);
    res.status(500).json({ message: "Failed to generate address" });
  }
};



export const getUserBalanceDetails = async (req, res) => {
  try {
    const userId = req.user.id; // from auth middleware
    const { type } = req.query; // ?type=deposit

    let filter = { user: userId };

    // If tab selected, filter by type
    if (type) {
      filter.type = type.toLowerCase();
    }

    console.log("fileter",filter);
    const transactions = await transactionSchema.find({type:filter.type}).populate("toUser","name email")
      .sort({ createdAt: -1 });
          console.log("transactions",transactions);


    res.status(200).json({
      success: true,
      count: transactions.length,
      transactions,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};