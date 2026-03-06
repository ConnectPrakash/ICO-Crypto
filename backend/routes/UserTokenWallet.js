import express from "express";
import { getMyTokenWallet } from "../controller/UserTokenWallet.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/my-tokens",protect,getMyTokenWallet)

export default router;