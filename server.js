import express from 'express'
import authRouter from './routes/auth.js'
import kycRouter from './routes/kyc.js'
import icoRouter from './routes/ICOProject.js'
import adminRoutes from './routes/adminRoutes.js'
import depositRoutes from './routes/deposit.js'
import tokenRoutes from './routes/TokenRoutes.js'
import UserTokenWallet from './routes/UserTokenWallet.js'
import supportRoutes from './routes/supportRoutes.js'
import messageRouter from './routes/messages.js'
import withdrawRouter from './routes/withdraw.js'
import contentRouter from './routes/AdminContent.js'
import fiatRouter from './routes/fiat.js'
import balanceRouter from './routes/Wallet.js'
import instanceRouter from './routes/internalTransfer.js'

import cors from 'cors';
import path from 'path';
import http from 'http';
import mongoose from 'mongoose';
import "./cron/vestingCron.js"
import { startTokenStatusCron } from './cron/tokenStatusCron.js'
import { Server } from 'socket.io'
import { socketAuth } from './socket/middleware.js'
import { socketHandlers } from './socket/handlers.js'
import {createDefaultSetting} from './controller/AdminSetting.js'

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads",express.static(path.join(process.cwd(),"uploads")));

app.use(cors({
  origin:process.env.CLIENT_URL,
  credentials:true
}));

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // frontend URL
    methods: ["GET", "POST"],
  },
});

io.use(socketAuth);

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

   socketHandlers(io,socket);

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});


const ConnectDB = async() =>{
  await mongoose.connect("mongodb+srv://PrakashConnect:Prakash%4012_34@cluster0.jynv0z8.mongodb.net/ICO")
.then(() => console.log("MongoDB connected"));
}

startTokenStatusCron();
createDefaultSetting();

app.use("/api/auth",authRouter);
app.use("/api/admin",adminRoutes)
app.use("/api/kyc",kycRouter);
app.use("/api/ico",icoRouter);
app.use("/api/deposits",depositRoutes);
app.use("/api/tokens",tokenRoutes);
app.use("/api/wallet",UserTokenWallet);
app.use("/api/support", supportRoutes);
app.use("/api/messages",messageRouter);
app.use("/api/withdraw",withdrawRouter);
app.use("/api/content",contentRouter);
app.use("/api/fiat-live",fiatRouter);
app.use("/api/balance",balanceRouter)
app.use("/api/internal-transfer",instanceRouter);

server.listen(5000,() => {
    ConnectDB();
    console.log("Server listening on 5000")
})