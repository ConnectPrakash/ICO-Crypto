import SupportTicketSchema from "../models/SupportTicketSchema.js";
import User from "../models/User.js";

export const createTicket = async(req, res) =>{
    try {
        const {subject, category, message} = req.body;
        console.log("createTicket",req.body,req.user)
        if(!subject || !message){
            return res.status(400).json({
                message:"Subject and message are required"
            });
        }

        const ticket = await SupportTicketSchema.create({
            user:req.user.id,
            subject,
            category,
            message
        });

        res.status(201).json({
            message:"Ticket created successfully",
            ticket
        })
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message:"Server error"
        })
    }
}

export const getTickets = async (req,res)=>{
    try {
        console.log("userId",req.user)
        const userId = req.user.id;
        

        const tickets = await SupportTicketSchema.find({user:userId}).sort({createdAt:-1});

        res.status(200).json({
            success:true,
            count:tickets.length,
            tickets
        })

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message:"Server error"
        })
    }
}

export const getAllTickets = async (req,res) =>{
    try {
         const tickets = await SupportTicketSchema.find({}).populate('user');

          res.status(200).json({
            success:true,
            count:tickets.length,
            tickets
        })
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message:"Server error"
        })
    }
}

export const ticketResolved = async (req,res) =>{
    try {
       const {ticketId} = req.params;
              console.log("ticketResolved id",ticketId)
       const tickets = await SupportTicketSchema.findById(ticketId);


       console.log("ticketResolved",tickets)
       tickets.status = "closed"

       await tickets.save();

       res.status(200).json({
        message:"support ticket resolved"
       })
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message:"Server error"
        })
    }
}

export const ticketDiscussion = async(req,res) =>{
     try {
       const {ticketId} = req.params;

       console.log("ticketDiscussion",req.params.ticketId);
       const tickets = await SupportTicketSchema.findById(ticketId);

       console.log("tickets",tickets);

       if(tickets.status === "closed"){
         tickets.status = "closed"
       }else{
         tickets.status = "pending"
       }

      console.log("closed");

       await tickets.save();

       res.status(200).json({
        message:"support ticket resolved"
       })
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message:"Server error"
        })
    }
}