import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { adminGetAllKycs, adminUpdateKycStatus, getKycDetails, getMyKyc, getSingleKyc, submitKyc } from "../controller/Kyc.js";
import adminMiddleware from "../middleware/adminMiddleware.js";
import upload from "../middleware/multer.js";

const router = express.Router();

router.post("/submitKyc",protect,upload.fields([
    {name:"documentFront",maxCount:1},
    {name:"selfie",maxCount:1},
    {name:"supportingDoc",maxCount:1}
]), submitKyc);

router.get("/getMyKyc",protect,getMyKyc);
router.get("/getSingleKyc/:userId",getSingleKyc);
router.get("/getAllKyc",adminMiddleware,adminGetAllKycs);
router.put("/UpdateKycStatus/:kycId",adminMiddleware,adminUpdateKycStatus);
router.get("/kycDetails",getKycDetails);
export default router;