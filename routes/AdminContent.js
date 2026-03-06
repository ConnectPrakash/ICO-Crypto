import express from 'express';
import { createContent, deleteContent, getAllContent, getContent, updateContent } from '../controller/Content.js';

const router = express.Router()

router.get("/",getAllContent);
router.get("/:id",getContent);
router.post("/",createContent);
router.put("/:id",updateContent);
router.delete("/:id",deleteContent);


export default router;