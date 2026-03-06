import User from "../models/User.js";
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv'
import { sendEmail } from "../utils/sendEmail.js";
import Kyc from "../models/Kyc.js";
import Vesting from "../models/Vesting.js";
import ICOPurchase from "../models/ICOPurchase.js";
import mongoose from "mongoose";
import { UAParser } from "ua-parser-js";
import LoginHistory from "../models/LoginHistory.js";
import speakeasy from "speakeasy";
import QRCode from "qrcode"; 
import Wallet from "../models/Wallet.js";
import AdminSetting from "../models/AdminSetting.js";
import referralCommission from "../models/referralCommission.js";
import SupportTicketSchema from "../models/SupportTicketSchema.js";
import ICOProject from "../models/ICOProject.js";

dotenv.config();

const generateReferralCode = (userName) => {
  return userName + Math.floor(1000 + Math.random() * 9000);
};

export const userRegister = async (req, res) => {
  try {

    const { userName, fullName, email, password, confirmPassword,sponsorCode } = req.body;
 
    console.log("axios")
    const existing = await User.findOne({ email });

    if (existing) return res.status(400).json({ message: "Email already Exists" });

    console.log("step0")

     let sponsorUser = null;

     if(sponsorCode){
      sponsorUser = await User.findOne({ referralCode:sponsorCode});

      if(!sponsorUser){
        return res.status(400).json({message:"Invalid referral Code"});
      }
     }

    const hashedPassword = await bcrypt.hash(password, 10);
console.log("step1")
    const user = new User({
      userName,
      fullName,
      email,
      password: hashedPassword,
      referralCode:generateReferralCode(userName),
      sponsor:sponsorUser ? sponsorUser._id:null
    });

    await user.save();
console.log("step2")

      if (sponsorUser) {
      sponsorUser.referredUsers.push(user._id);
      await sponsorUser.save();
    }
console.log("step3")

    await Wallet.create({
      user:user._id,
      referralBalance:0
    });
console.log("step4")

    const settings = await AdminSetting.findOne();

    if(settings && settings.signupBonusEnabled){

      if(settings?.signupBonusForNewUser > 0){
            await referralCommission.create({
              sponsor: user._id,
              referredUser: user._id,
              sourceType: "signup",
              sourceId: user._id,
              commissionAmount: settings.signupBonusForNewUser,
              commissionRate: 0,
              status: "paid"
            });

            await Wallet.updateOne(
              {user:user._id},
              { $inc: { referralBalance: settings.signupBonusForNewUser } }
            )
      }

         if (sponsorUser && settings.signupBonusForSponsor > 0) {

        await referralCommission.create({
          sponsor: sponsorUser._id,
          referredUser: user._id,
          sourceType: "signup",
          sourceId: user._id,
          commissionAmount: settings.signupBonusForSponsor,
          commissionRate: 0,
          status: "paid"
        });

        await Wallet.updateOne(
          { user: sponsorUser._id },
          { $inc: { referralBalance: settings.signupBonusForSponsor } }
        );
      }

      user.signupBonusGiven = true;
      await user.save();
    }

    await sendEmail({
      to: email,
      subject: "Welcome to our OTC",
      html: `
              <div>
                  <h2>Welcome, ${userName}</h2>
                     <p>Your account has been created successfully.</p>
          <p>You can now log in and start using the app.</p>
          <br/>
          <p>— Team Your App</p>
              </div>
            `
    });
    res.status(201).json({ message: "User registered" });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
}

export const userLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });


    const ip = req.headers["x-forwarded-for"]?.split(",")[0] || 
    req.socket.remoteAddress;

    const userAgent = req.headers["user-agent"];
    const parser = new UAParser(userAgent);
    const ua = parser.getResult();

    await LoginHistory.create({
      userId:user._id,
      ipAddress:ip,
      userAgent,
      device:ua.device.type || "Desktop",
      os:ua.os.name,
      browser:ua.browser.name
    })


      if (user.twoFactorEnabled) {
      return res.json({
        twoFactorRequired: true,
        userId: user._id
      });
    }
    // create JWT token
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      message: "Login successfully",
      token,
      user: {
        id: user._id,
        email: user.email,
        userName: user.userName
      }
    })
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
}

export const getSingleUser = async (req, res) => {
  try {
    const { userId } = req.params;
    console.log("userId,",userId)
    const data = await User.findById(userId);
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
}

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { fullName, email } = req.body;

    const profileImage = req.file?.path;
        console.log("profileImage", profileImage);

    console.log("profileImage", req.body);

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        fullName,
        email,
        profileImage
      },
      { new: true }
    ).select("-password");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser
    })
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({
      success: false,
      message: "Profile update failed",
    });
  }

}

export const getAllUsersWithKyc = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || "";

    const skip = (page - 1) * limit;

    // Search condition
    const matchStage = search
      ? {
          $or: [
            { fullName: { $regex: search, $options: "i" } },
            { userName: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
            { role: { $regex: search, $options: "i" } },
          ],
        }
      : {};

    // Aggregation pipeline
    const pipeline = [
      { $match: matchStage },

      {
        $lookup: {
          from: "kycs",
          localField: "_id",
          foreignField: "userId",
          as: "kyc",
        },
      },
      {
        $unwind: {
          path: "$kyc",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          fullName: 1,
          userName: 1,
          email: 1,
          profileImage: 1,
          role: 1,
          createdAt: 1,
          kycStatus: {
            $ifNull: ["$kyc.status", "not_submitted"],
          },
        },
      },
      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
    ];

    // Execute aggregation
    const users = await User.aggregate(pipeline);

    // Total count (for pagination)
    const totalUsers = await User.countDocuments(matchStage);

    res.status(200).json({
      users,
      totalUsers,
      totalPages: Math.ceil(totalUsers / limit),
      currentPage: page,
    });
  } catch (error) {
    console.error("getAllUsersWithKyc error:", error);
    res.status(500).json({ message: "Failed to fetch users" });
  }
};

export const getAdminDashboardStats = async (req, res) => {
  try {

    const [
      totalUsers,
      pendingKyc,
      activeTrades, 
      revenueAgg, 
      recentUsers, 
      pendingTickets, 
      resolvedTickets, 
      liveTokens, 
      upcomingTokens,
      recentKycUsers,
      recentSupportTickets
    ] = await Promise.all([
      // Total Users
      User.countDocuments(),

      // Pending KYC
      Kyc.countDocuments({ status: "pending" }),

      // Completed Trade
      Vesting.countDocuments({ status: "COMPLETED" }),

      // Revenue
      ICOPurchase.aggregate([
        {
          $match: {
            status: "ALLOCATED"
          }
        },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$paidAmount" }
          }
        }

      ]),

      // Recent User
      User.aggregate([
        { $sort: { createdAt: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: "kycs",
            localField: "_id",
            foreignField: "userId",
            as: "kyc"
          }
        },
        {
          $unwind: {
            path: "$kyc",
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $project: {
            fullName: 1,
            email: 1,
            createdAt: 1,
            profileImage:1,
            kycStatus: { $ifNull: ["$kyc.status", "not_submitted"] }
          }
        }
      ]),

      // pending Tickets
      SupportTicketSchema.countDocuments({status:"pending"}),

      // resolved Tickets
      SupportTicketSchema.countDocuments({status:"closed"}),

      // LIVE Tokens
      ICOProject.countDocuments({status:"LIVE"}),

      // UPCOMING Tokens
      ICOProject.countDocuments({status:"UPCOMING"}),

  

        // 🆕 Recent KYC Submissions
      Kyc.aggregate([
        { $sort: { createdAt: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: "users",
            localField: "userId",
            foreignField: "_id",
            as: "user"
          }
        },
        { $unwind: "$user" },
        {
          $project: {
            status: 1,
            createdAt: 1,
            fullName: "$user.fullName",
            email: "$user.email",
            profileImage: "$user.profileImage"
          }
        }
      ]),
    
   

      // 🆕 Recent Support Tickets
      SupportTicketSchema.aggregate([
        { $sort: { createdAt: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: "users",
            localField: "user",
            foreignField: "_id",
            as: "user"
          }
        },
        { $unwind: "$user" },
        {
          $project: {
            subject: 1,
            status: 1,
            priority: 1,
            createdAt: 1,
            fullName: "$user.fullName",
            email: "$user.email"
          }
        }
      ])

    ]);

    res.json({
      stats: {
        totalUsers,
        pendingKyc,
        activeTrades,
        revenueAgg,
        recentUsers,
        pendingTickets,
        resolvedTickets,
        liveTokens,
        upcomingTokens,
         recentKycUsers,
        recentSupportTickets
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch recent users" });
  }
}

export const getIcoDashboardSummary = async (req, res) => {
  try {
    const userId = req.user.id;
    console.log("userId", userId);

    const summary = await ICOPurchase.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId)
        }
      },
      {
        $group: {
          _id: null,
          totalInvested: { $sum: "$paidAmount" },
          totalTokens: { $sum: "$tokenAmount" },
          lockedTokens: {
            $sum: {
              $cond: [{ $eq: ["$status", "LOCKED"] }, "$tokenAmount", 0]
            }
          },
          availableTokens: {
            $sum: {
              $cond: [
                { $eq: ["$status", "ALLOCATED"] },
                "$tokenAmount",
                0
              ]
            }
          }
        }
      }
    ]);


    const chart = await ICOPurchase.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId) } },
      {
        $lookup: {
          from: "icoprojects",
          localField: "projectId",
          foreignField: "_id",
          as: "project"
        }
      },
      {
        $unwind: "$project"
      },
      {
        $group: {
          _id: "$project.symbol",
          value: { $sum: "$paidAmount" }
        }
      }
    ]);

    // Recent User
    const RecentUser = await User.aggregate([
      { $sort: { createdAt: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "kycs",
          localField: "_id",
          foreignField: "userId",
          as: "kyc"
        }
      },
      {
        $unwind: {
          path: "$kyc",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $project: {
          fullName: 1,
          email: 1,
          createdAt: 1,
          kycStatus: { $ifNull: ["$kyc.status", "not_submitted"] }
        }
      }
    ]);

    const RecentTransaction = await ICOPurchase.aggregate([
      { $match:{userId: new mongoose.Types.ObjectId(userId)}},
      { $sort:{createdAt:-1}},
      { $limit: 5},
      {
        $lookup:{
          from:"projects",
          localField:"projectId",
          foreignField:"_id",
          as:"project"
        }
      },
    
      {
        $project:{
          paidAmount:1,
          tokenAmount:1,
          status:1,
          createdAt:1,
          "project.name":1,
          "project.symbol":1
        }
      }
    ]);

    const recentLogin = await LoginHistory.find({userId})
    .sort({loggedAt:-1})
    .limit(5)
    .select("ipAddress device os browser location loggedAt");

    res.json({
      ...summary[0],
      RecentTransaction,
      chart,
      RecentUser,
      recentLogin
    })
  } catch (error) {
    res.status(500).json({ message: "Dashboard error" });
  }
}

export const setup2FA = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.twoFactorEnabled) {
      return res.status(400).json({ message: "2FA already enabled" });
    }

    // Generate Secret
    const secret = speakeasy.generateSecret({
      length: 20,
      name: `MyICO (${user.email})`
    });

    // Save temp secret
    user.twoFactorTempSecret = secret.base32;
    await user.save();

    // Generate QR Code
    const qrCode = await QRCode.toDataURL(secret.otpauth_url);

    res.json({
      qrCode,
      secret: secret.base32 // optional (for manual entry testing)
    });

  } catch (error) {
    console.error("Setup 2FA Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const verify2FA = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ message: "OTP is required" });
    }

    const user = await User.findById(req.user.id)
      .select("+twoFactorTempSecret +twoFactorSecret");

    if (!user || !user.twoFactorTempSecret) {
      return res.status(400).json({ message: "2FA not initialized" });
    }

    const cleanedToken = String(token).trim();

    const verified = speakeasy.totp.verify({
      secret: user.twoFactorTempSecret,
      encoding: "base32",
      token: cleanedToken,
      step: 30,
      window: 3
    });

    if (!verified) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    user.twoFactorSecret = user.twoFactorTempSecret;
    user.twoFactorTempSecret = undefined;
    user.twoFactorEnabled = true;

    await user.save();

    res.json({ message: "2FA enabled successfully" });

  } catch (error) {
    console.error("Verify 2FA Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const verifyLogin2FA = async (req,res) => {
  const {userId, token} = req.body;

  const user = await User.findById(userId).select("+twoFactorSecret");

  if(!user || !user.twoFactorEnabled){
    return res.status(400).json({message:"Invalid request"})
  }

  const verified = speakeasy.totp.verify({
    secret: user.twoFactorSecret,
    encoding: "base32",
    token,
    window: 1
  })

    if (!verified) {
    return res.status(400).json({ message: "Invalid OTP" });
  }

   // create JWT token
    const jwtToken = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

  res.json({
    token: jwtToken,
    user: {
      id: user._id,
      email: user.email
    }
  });
}

export const disable2FA = async (req,res) =>{
  const user = await User.findById(req.user.id);
   console.log("disable2FA")
  if(!user.twoFactorEnabled){
    return res.status(400).json({message:"2FA already disabled"});
  }

  user.twoFactorEnabled = false;
  user.twoFactorSecret = undefined;
  // user.twoFactorTempSecret = undefined;

  await user.save();

  res.json({message:"2FA disabled successfully"})
}

export const setAntiPhishingCode = async (req, res) => {
  try {
    const { code } = req.body;

    console.log("setAntiphishingcode",code);

    if (!code || code.length < 4) {
      return res.status(400).json({
        message: "Code must be at least 4 characters"
      });
    }

    const user = await User.findById(req.user.id);

    user.antiPhishingCode = code;

    await user.save();

    res.json({
      message: "Anti-phishing code set successfully"
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const changePassword = async (req,res) => {
  try {
      const { currentPassword, newPassword, confirmPassword } = req.body;


      console.log("changePassword",req.body);

      if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "New passwords do not match"
      });
    }

      if (newPassword.length < 4) {
      return res.status(400).json({
        message: "Password must be at least 8 characters"
      });
    }
console.log("user");
    const user = await User.findById(req.user.id).select("+password");
console.log("user",user);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    //   const isMatch = await bcrypt.compare(currentPassword, user.password);

    // if (!isMatch) {
    //   return res.status(400).json({
    //     message: "Current password is incorrect"
    //   });
    // }

    const isSamePassword = await bcrypt.compare(newPassword, user.password);

     if (isSamePassword) {
      return res.status(400).json({
        message: "New password must be different from old password"
      });
    }

     const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);

    await user.save();

    res.json({
      message: "Password updated successfully"
    });

  } catch (error) {
    console.error("fetching Change Password",error);
    res.status(500).json({message:"Server error"})
  }
}


export const getEmailUser = async(req,res) =>{
  try {
     const {email} = req.query;

     const user = await User.findOne({email}).select("userName email");

     if(!user){
      return res.status(404).json({message:"User not found"});
      }

     res.json(user);

  } catch (error) {
    console.error("fetching email User Error",error);
    res.status(500).json({message:"Server error"});
  }
}