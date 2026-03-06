import ICOProject from "../models/ICOProject.js";

export const createIcoProject = async(req,res) => {
  try {
       const {
        name,
        symbol,
        totalSupply,
        // tokenPrice,
        acceptedCurrency,
        minBuy,
        maxBuy,
        // saleStart,
        // saleEnd,
    } = req.body;


    const stages = req.body.stages ? JSON.parse(req.body.stages) :[];

    if(!stages.length){
        return res.status(400).json({
            message:"At least one sale stage is required"
        });
    }

    for(let i = 0;i< stages.length;i++){
        const {price, allocation, startDate, endDate} = stages[i];

        if(!price || !allocation || !startDate || !endDate){
            return res.status(400).json({
                message:`All fields are required for stage ${i + 1}`
            })
        }

        if(new Date(startDate) >= new Date(endDate)){
            return res.status(400).json({
                message:`Invalid date range in stage ${i + 1}`
            })
        }
    }

    const sortedStages = [...stages].sort(
        (a,b) => new Date(a.startDate) - new Date(b.startDate)
    );

    for(let i = 0;i < sortedStages.length - 1; i++){
        if(new Date(sortedStages[i].endDate) > new Date(sortedStages[i + 1].startDate)){
            return res.status(400).json({
                message:"Sale stages must not overlap"
            });
        }
    }

      let vesting = null;

      if (req.body.vesting) {
      vesting = JSON.parse(req.body.vesting);
    }


    const tokenImage = req.file?.path;


    // if(saleStart >= saleEnd) {
    //     return res.status(400).json({message:"Invalid sale time"});
    // }

    const project = await ICOProject.create({
        name,
        symbol,
        totalSupply,
        remainingSupply:totalSupply,
        acceptedCurrency,
        minBuy,
        maxBuy,
        stages: sortedStages,
        vesting,
        tokenImage,
        createdBy:req.user.id
    });

    res.status(201).json({
        success:true,
        project
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
        message:"Failed to create ICO Project"
    })
  }
 
}

export const getIcoProjects = async (req, res) => {
  try {
    const now = new Date();

    const projects = await ICOProject.find({
      status: { $in: ["UPCOMING", "LIVE", "ENDED"] }
    }).sort({ createdAt: -1 });

    const groupedStages = {
      LIVE: [],
      UPCOMING: [],
      ENDED: []
    };

    projects.forEach(project => {
      const stages = project.stages || [];

      stages.forEach(stage => {
        const stageStatus =
          now < stage.startDate
            ? "UPCOMING"
            : now > stage.endDate
            ? "ENDED"
            : "LIVE";

        groupedStages[stageStatus].push({
          projectId: project._id,
          name: project.name,
          symbol: project.symbol,
          tokenImage: project.tokenImage,
          totalSupply: project.totalSupply,
          remainingSupply: project.remainingSupply,
          acceptedCurrency: project.acceptedCurrency,

          stage: {
            _id: stage._id,
            name: stage.name,
            price: stage.price,
            allocation: stage.allocation,
            startDate: stage.startDate,
            endDate: stage.endDate
          }
        });
      });
    });

    res.json({
      success: true,
      projects: groupedStages
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};


// Get Single ICO Project
    export const getIcoProjectsById = async (req,res) =>{

        try {
             const project = await ICOProject.findById(req.params.id);
        
        const now = new Date();
        const stages = project?.stages || [];

        let currentStage = null;

        if (stages?.length > 0){
            const sortedStages = [...stages].sort(
                (a,b) => new Date(a.startDate) - new Date(b.startDate)
            );

             if (project.status === "LIVE") {
        currentStage = sortedStages.find(
          stage =>
            now >= new Date(stage.startDate) &&
            now <= new Date(stage.endDate)
        );
      }

      if (project.status === "UPCOMING") {
        currentStage = sortedStages.find(
          stage => new Date(stage.startDate) > now
        );
      }

      if (project.status === "ENDED") {
        currentStage = sortedStages[sortedStages.length - 1];
      }
        }

        console.log("project",project)

        res.json({success:true,
            project:{
                _id:project._id,
                name:project.name,
                symbol:project.symbol,
                tokenImage:project.tokenImage,
                totalSupply:project.totalSupply,
                remainingSupply:project.remainingSupply,
                acceptedCurrency: project.acceptedCurrency,
                minBuy: project.minBuy,
                maxBuy: project.maxBuy,
                status: project.status,
                vesting: project.vesting,

                stage: currentStage ? {
                    _id:currentStage._id,
                    name:currentStage.name,
                    price:currentStage.price,
                    allocation:currentStage.allocation,
                    startDate:currentStage.startDate,
                    endDate:currentStage.endDate
                }:
                null
            }});
        } catch (error) {
            console.error(error);
            res.status(500).json({message:"Server error"})
        }
       
    }