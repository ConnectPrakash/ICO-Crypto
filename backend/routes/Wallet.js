import express from "express";
import { getUserAllBalances } from "../controller/Wallet.js";

const router = express.Router();

router.get("/balances/:userId", getUserAllBalances);

export default router;
