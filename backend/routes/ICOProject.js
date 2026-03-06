import express from "express";
import { createIcoProject, getIcoProjects, getIcoProjectsById } from "../controller/ICOProject.js";
import { protect } from "../middleware/authMiddleware.js";
import { buyIcoToken, getIcoAllPurchases, getIcoPurchases } from "../controller/ICOPurchase.js";
import upload from "../middleware/multer.js";

const router = express.Router();

router.get("/icos",getIcoProjects);
router.get("/icos/:id",getIcoProjectsById);
router.post('/create-ico',protect,upload.single("tokenImage"), createIcoProject)
router.post("/buy",protect,buyIcoToken);
router.get("/getIcoPurchases",protect,getIcoPurchases);

router.get("/getIcoAllPurchases",getIcoAllPurchases);
export default router;  