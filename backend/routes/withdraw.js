import express from 'express'
import { protect } from '../middleware/authMiddleware.js';
import { adminCreateWithdraw, createWithdraw, getWithdraw } from '../controller/Withdraw.js';

const router = express.Router();

router.post("/",protect,createWithdraw);
router.post("/admin/:userId",adminCreateWithdraw);
router.get("/",protect,getWithdraw)
export  default router;