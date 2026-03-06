import express from 'express'
import { protect } from '../middleware/authMiddleware.js';
import { createDeposit, createDepositAddress, getDeposit, getMyDeposits, getPortfolio, getUserDeposits,getUserBalanceDetails, getAllDeposits } from '../controller/Deposit.js';

const router = express.Router();

router.post("/",protect,createDeposit);
router.get("/my",protect,getMyDeposits);
router.get("/my/:userId",getUserDeposits);
router.get("/getCryptoBalance",protect, getPortfolio);
router.post("/deposit/address",protect, createDepositAddress);
router.get("/deposit/:symbol",protect, getDeposit);

router.get("/transactions",protect,getUserBalanceDetails);

router.get("/depositAll",getAllDeposits);
// router.get("/withdrawAll",getAllWithdraws);

export default router;