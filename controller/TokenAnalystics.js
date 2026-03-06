import { response } from "express";
import ICOProject from "../models/ICOProject.js";
import mongoose from "mongoose";
import ICOPurchase from "../models/ICOPurchase.js";


export const getTokenAnalytics = async(req,res) =>{
  try {
    const now = new Date();

    const data = await ICOProject.aggregate([

      { $unwind: "$stages" },

      {
        $lookup: {
          from: "icopurchases",
          let: { stageId: "$stages._id" },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$stageId", "$$stageId"] }
              }
            },
            {
              $group: {
                _id: null,
                soldTokens: { $sum: "$tokenAmount" },
                raisedAmount: { $sum: "$paidAmount" }
              }
            }
          ],
          as: "sales"
        }
      },

      /* 3️⃣ Safe defaults */
      {
        $addFields: {
          soldTokens: {
            $ifNull: [{ $arrayElemAt: ["$sales.soldTokens", 0] }, 0]
          },
          raisedAmount: {
            $ifNull: [{ $arrayElemAt: ["$sales.raisedAmount", 0] }, 0]
          }
        }
      },

      /* 4️⃣ Shape stage */
      {
        $project: {
          projectId: "$_id",
          name: 1,
          symbol: 1,
          status: 1,

          stageId: "$stages._id",
          stageName: "$stages.name",
          price: "$stages.price",
          allocation: "$stages.allocation",

          soldTokens: 1,
          remainingTokens: {
            $subtract: ["$stages.allocation", "$soldTokens"]
          },

          raisedAmount: 1,
          startDate: "$stages.startDate",
          endDate: "$stages.endDate"
        }
      },

      /* 5️⃣ Compute stage status */
      {
        $addFields: {
          stageStatus: {
            $cond: [
              { $gt: ["$startDate", now] },
              "UPCOMING",
              {
                $cond: [
                  {
                    $and: [
                      { $lte: ["$startDate", now] },
                      { $gte: ["$endDate", now] }
                    ]
                  },
                  "LIVE",
                  "ENDED"
                ]
              }
            ]
          }
        }
      },

      /* 6️⃣ Group back per project */
      {
        $group: {
          _id: "$projectId",
          name: { $first: "$name" },
          symbol: { $first: "$symbol" },
          tokenImage: {$first:  "$tokenImage"},
          status: { $first: "$status" },

          totalSold: { $sum: "$soldTokens" },
          totalRaised: { $sum: "$raisedAmount" },

          upcomingStages: {
            $sum: { $cond: [{ $eq: ["$stageStatus", "UPCOMING"] }, 1, 0] }
          },
          liveStages: {
            $sum: { $cond: [{ $eq: ["$stageStatus", "LIVE"] }, 1, 0] }
          },
          endedStages: {
            $sum: { $cond: [{ $eq: ["$stageStatus", "ENDED"] }, 1, 0] }
          },

          stages: {
            $push: {
              stageId: "$stageId",
              stageName: "$stageName",
              price: "$price",
              allocation: "$allocation",
              soldTokens: "$soldTokens",
              remainingTokens: "$remainingTokens",
              raisedAmount: "$raisedAmount",
              startDate: "$startDate",
              endDate: "$endDate",
              status: "$stageStatus"
            }
          }
        }
      },

      /* 7️⃣ Sort newest project first */
      { $sort: { createdAt: -1 } }
    ]);

    /* 🔢 Global summary */
    const summary = {
      totalProjects: data.length,
      totalStages: data.reduce((a, b) => a + b.stages.length, 0),

      upcomingStages: data.reduce((a, b) => a + b.upcomingStages, 0),
      liveStages: data.reduce((a, b) => a + b.liveStages, 0),
      endedStages: data.reduce((a, b) => a + b.endedStages, 0),

      totalSold: data.reduce((a, b) => a + b.totalSold, 0),
      totalRaised: data.reduce((a, b) => a + b.totalRaised, 0)
    };

    res.json({
      summary,
      projects: data
    });
  } catch (error) {
    console.error("Analytics error:", error);
    res.status(500).json({ message: "Failed to load token analytics" });
  }
}


export const getTokenAnalyticsDetails = async (req, res) => {
  try {
    const projectId = new mongoose.Types.ObjectId(req.params.id);

    /* ---------------- PROJECT INFO ---------------- */
    const project = await ICOProject.findById(projectId).lean();
      // console.log("getTokenAnalyticsDetails",project)
    if (!project) {
      return res.status(404).json({ message: "ICO Project not found" });
    }

    /* ---------------- PURCHASE + USER AGG ---------------- */
    const buyers = await ICOPurchase.aggregate([
      {
        $match: {
          projectId: projectId
        }
      },

      /* Join User */
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user"
        }
      },
      { $unwind: "$user" },

      /* Calculations */
      {
        $addFields: {
          totalTokens: "$tokenAmount",

          /* Since no claim system yet */
          claimableTokens: {
            $cond: {
              if: project.vesting?.enabled,
              then: 0,
              else: "$tokenAmount"
            }
          },

          lockedTokens: {
            $cond: {
              if: project.vesting?.enabled,
              then: "$tokenAmount",
              else: 0
            }
          },

          availableBalance: {
            $cond: {
              if: project.vesting?.enabled,
              then: 0,
              else: "$tokenAmount"
            }
          }
        }
      },

      /* Shape final response */
      {
        $project: {
          _id: 0,
          userId: "$user._id",
          fullName: "$user.fullName",
          email: "$user.email",
          stageId:1,
          paidAmount: 1,
          totalTokens: 1,
          claimableTokens: 1,
          lockedTokens: 1,
          availableBalance: 1,
          status: 1,
          purchaseDate: "$createdAt"
        }
      },

      { $sort: { purchaseDate: -1 } }
    ]);

   const stageStats = await ICOProject.aggregate([
  { $match: { _id: projectId } },
  { $unwind: "$stages" },

  {
    $lookup: {
      from: "icopurchases",
      let: { stageId: "$stages._id" },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                { $eq: ["$stageId", "$$stageId"] },
                { $eq: ["$projectId", projectId] }
              ]
            }
          }
        },
        {
          $group: {
            _id: null,
            soldTokens: { $sum: "$tokenAmount" },
            raisedAmount: { $sum: "$paidAmount" },
            totalBuyers: { $addToSet: "$userId" }
          }
        }
      ],
      as: "purchaseStats"
    }
  },

  {
    $addFields: {
      soldTokens: { $ifNull: [{ $arrayElemAt: ["$purchaseStats.soldTokens", 0] }, 0] },
      raisedAmount: { $ifNull: [{ $arrayElemAt: ["$purchaseStats.raisedAmount", 0] }, 0] },
      totalBuyers: {
        $size: { $ifNull: [{ $arrayElemAt: ["$purchaseStats.totalBuyers", 0] }, []] }
      }
    }
  },

  {
    $project: {
      _id: "$stages._id",
      name: "$stages.name",
      price: "$stages.price",
      allocation:"$stages.allocation",
      startDate:"$stages.startDate",
      endDate:"$stages.endDate",
      isActive: "$stages.isActive",
      soldTokens: 1,
      raisedAmount: 1,
      totalBuyers: 1
    }
  }
]);



    let analytics = await ICOPurchase.aggregate([
      {
        $match:{
          projectId:projectId
        }
      },
      {
        $group:{
          _id:"$projectId",
          soldTokens:{$sum:"$tokenAmount"},
          raisedAmount:{$sum:"$paidAmount"},
          totalBuyers:{$addToSet:"$userId"}
        }
      },{
        $project:{
          _id:1,
          soldTokens:1,
          raisedAmount:1,
          totalBuyers:{$size :"$totalBuyers"}
        }
      }
      
    ])


     analytics = analytics[0]|| {
  soldTokens: 0,
  raisedAmount: 0,
  totalBuyers: 0  
};

// console.log("analytics",analytics);
// console.log("buyer",buyers);
// console.log("stats",stats);

// console.log("analytics",analytics)
    res.json({
      project: {
        name: project.name,
        symbol: project.symbol,
        vesting: project.vesting,
        stages:project.stages,
        tokenImage:project.tokenImage,
        totalSupply: project.totalSupply
      },
      analytics:{
         soldTokens:analytics.soldTokens,
         raisedAmount:analytics.raisedAmount,
         totalBuyers:analytics.totalBuyers,
         remainingTokens:project.totalSupply - analytics.soldTokens
      },
      buyers,
      stageStats
    });
  } catch (error) {
    console.error("Token analytics error:", error);
    res.status(500).json({ message: "Failed to fetch token analytics" });
  }
};

export const updateTokenStage = async (req,res) =>{
  try{
    const {projectId, stageId} = req.params;

    const project = await ICOProject.findOne(
      {_id:projectId, "stages._id":stageId},
      {"stages.$":1}
    );

    if(!project || !project.stages.length){
      return res.status(404).json({message:"Stage not found"});
    }

    const stage = project.stages[0];
    const now = new Date();

    if(now >= new Date(stage.endDate)){
      return res.status(400).json({
        message:"Cannot edit active or ended stage"
      });
    }

    const result = await ICOProject.updateOne(
      {
        _id:projectId,
        "stages._id":stageId
      },
      {
        $set:{
          "stages.$.price":req.body.price,
          "stages.$.allocation":req.body.allocation,
          "stages.$.startDate":req.body.startDate,
          "stages.$.endDate":req.body.endDate
        }
      }
    );

    if(result.matchedCount === 0){
      return res.status(404).json({
        message:"Project or Stage not found"
      });
    }

    res.json({
      message:"Stage updated successfully"
    })
  }
  catch(err){
    console.error(err);
    res.status(500).json({message:"Update failed"})
  }
}