import express from 'express'
import { getTokenAnalytics, getTokenAnalyticsDetails, updateTokenStage } from '../controller/TokenAnalystics.js';

const router = express.Router();

router.get("/analytics",getTokenAnalytics);
router.get("/token-analytics/:id",getTokenAnalyticsDetails);
router.put("/:projectId/stage/:stageId",updateTokenStage)
export default router;