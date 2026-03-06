import Kyc from "../models/Kyc.js";
import { sendEmail } from "../utils/sendEmail.js";


export const submitKyc = async (req,res) =>{
    try {

        console.log("submitKyc",req.body);

        const existing = await Kyc.findOne({userId:req.user.id});

        if(existing){
            return res.status(400).json({message:"KYC already submitted"});
        }

        const documentFront = req.files?.documentFront?.[0]?.path;
        const selfie = req.files?.selfie?.[0]?.path;
        const supportingDoc = req.files?.supportingDoc?.[0]?.path;

        if(!documentFront || !selfie || !supportingDoc){
            console.log("document required",documentFront, selfie, supportingDoc);
            return res.status(400).json({message:"All documents required"});
        }       


        const kyc = await Kyc.create({
            userId:req.user.id,
            firstName:req.body.firstName,
            lastName:req.body.lastName,
            dateOfBirth:req.body.dateOfBirth,
            nationality:req.body.nationality,
            address:req.body.address,
            documentType:req.body.documentType,
            documentNumber:req.body.documentNumber,
            supportingDocType:req.body.supportingDocType,
            documentFront,
            selfie,
            supportingDoc,
        });

        res.status(201).json({
            success:true,
            message:"KYC submitted successfully",
            kyc
        });


    } catch (error) {
        res.status(500).json({message:error.message});
    }
}

// get single user kyc data
export const getMyKyc = async (req,res) =>{

    // console.log("getMyKyc")
    const kyc = await Kyc.findOne({userId:req.user.id});
    res.json(kyc);

    
}

export const getSingleKyc = async(req,res) =>{
    const userId = req.params.userId;
    const kyc = await Kyc.findOne({userId:userId});
    res.json(kyc);
}
// get All kycs data
export const adminGetAllKycs = async (req,res) =>{
   try {
    //    const page = parseInt(req.query.page) || 1;
    //    const limit = parseInt(req.query.limit) || 10;
    //    const skip = (page - 1) * limit;

    //    const [kycList, total] = await Promise.all([
    //     Kyc.find().populate("user","email")
    //     .sort({createdAt:-1}).skip(skip).limit(limit),

    //     Kyc.countDocuments()
    //    ]);

    //    res.json({
    //     data:kycList,
    //     totalPages:Math.ceil(total / limit),
    //     currentPage:page,
    //     totalRecords:total
    //    });
const pendingCount = await Kyc.countDocuments({ status: "pending" });
const approvedCount = await Kyc.countDocuments({ status: "approved" });
const rejectedCount = await Kyc.countDocuments({ status: "rejected" });


    const data = await Kyc.find({});
    res.json({
data,
pending: pendingCount,
  approved: approvedCount,
  rejected: rejectedCount
    }
    
    );

   } catch (error) {
    console.error("KYC Fetch Error",error);
    res.status(500).json({message:"Server error"});
   }
}

// admin approve/reject
export const adminUpdateKycStatus = async (req,res) =>{
    try {
         const {status, rejectionReason} = req.body;
console.log("req",req.body);
console.log("req",req.params.kycId)
    const kyc = await Kyc.findById(req.params.kycId).populate("userId");
    if(!kyc) return res.status(404).json({message:"KYC not found"});

    kyc.status = status;
    kyc.rejectionReason= status === "rejected" ? rejectionReason : null;
    kyc.reviewedAt = new Date();
    kyc.reviewedBy = req.admin.id;

    await kyc.save();

    await sendEmail({
        to:kyc.userId.email,
        subject:`KYC ${status.toUpperCase()}`,
        html:`
          <h3>KYC Status Update</h3>
          <p>Your KYC has been <strong>${status}</strong>.</p>
          ${
            status === "rejected" ? `<p><b>Reason:</b> ${reason}</p>`:""
          }
        `
    })

    res.json({
        success:true,
        message:"KYC status updated & email sent"
    });

    } catch (error) {
        res.status(500).json({message:error.message});
    }
   

}

export const getKycDetails = async(req,res) =>{
    // console.log("getKycDetails",req.query);

    const {kycId} = req.query;
    const data = await Kyc.findById(kycId).populate("userId");
    res.json(data);
}