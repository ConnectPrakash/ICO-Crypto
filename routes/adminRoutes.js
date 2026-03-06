    import express from 'express'
import { adminLogin, createAsset, deleteAsset, getAssets, toggleAsset } from '../controller/Admin.js';
import { getAdminDashboardStats } from '../controller/User.js';
import { adminCreateDeposit } from '../controller/Deposit.js';
import adminAuth from '../middleware/adminMiddleware.js';
import { getDefaultSettings } from '../controller/AdminSetting.js';
import { createBank, deleteBank, getBankById, getBankBySymbol, getBanks, updateBank } from '../controller/Bank.js';

const router = express.Router();

router.post("/login",adminLogin);
router.get("/recent-users",getAdminDashboardStats);
router.post("/deposits/:userId",adminCreateDeposit);

router.post("/assets",adminAuth,createAsset);
router.get("/assets",adminAuth,getAssets);
router.patch("/assets/:id/toggle", adminAuth, toggleAsset);
router.delete("/assets/:id",deleteAsset);

router.get("/settings",getDefaultSettings);

router.get("/bank", getBanks);
router.get("/bank/:id", getBankById);
router.get("/bankSymbol/:symbol", getBankBySymbol);

router.post("/bank", createBank);
router.put("/bank/:id", updateBank);
router.delete("/bank/:id", deleteBank);

export default router;