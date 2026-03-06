import express from 'express'
import { protect } from '../middleware/authMiddleware.js';
import { createTicket, getAllTickets, getTickets, ticketDiscussion, ticketResolved } from '../controller/supportController.js';

const router = express.Router();

router.post("/tickets",protect,createTicket);
router.get("/tickets",protect,getTickets);
router.get("/tickets/all",getAllTickets);
router.patch("/tickets/resolved/:ticketId",ticketResolved);
router.patch("/tickets/discussion/:ticketId",ticketDiscussion);
export default router;