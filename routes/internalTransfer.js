import express from 'express'
import { protect } from '../middleware/authMiddleware.js';
import { getInternalTransfer, internalTransfer } from '../controller/InternalTransfer.js';

const router = express.Router();

router.post("/",protect,internalTransfer)
router.get("/All",getInternalTransfer)
export default router;