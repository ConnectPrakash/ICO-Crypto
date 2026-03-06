import express from 'express'
import messageSchema from '../models/messageSchema.js';

const router = express.Router();

router.get('/messages/:ticketId',async(req,res) =>{
    try {
        const messages = await messageSchema.find({
            ticketId:req.params.ticketId
        }).sort({createdAt:1});

        res.status(200).json(messages);
    } catch (error) {
        res.status(500).json({message:"Unable to load messages"});
    }
})

export default router;