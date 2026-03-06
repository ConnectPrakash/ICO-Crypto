import express from 'express';
import { changePassword, disable2FA, getAllUsersWithKyc, getEmailUser, getIcoDashboardSummary, getSingleUser, setAntiPhishingCode, setup2FA, updateProfile, userLogin, userRegister, verify2FA, verifyLogin2FA } from '../controller/User.js';
import upload from '../middleware/multer.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post("/register",userRegister);

router.post("/login",userLogin);

router.get("/singleUser/:userId",getSingleUser);

router.post('/change-password',protect, changePassword);

router.put("/updateProfile",protect,upload.single("profileImage"),updateProfile);

router.get("/getAllUsersWithKyc",getAllUsersWithKyc);

router.get("/getIcoDashboardSummary",protect,getIcoDashboardSummary);

router.post("/2fa/setup",protect, setup2FA);

router.post("/2fa/verify",protect, verify2FA);

router.post("/verify-login-2fa",verifyLogin2FA);

router.post("/2fa/disable",protect,disable2FA);

router.post("/set-anti-phishing",protect,setAntiPhishingCode);

router.get("/users/check-email",protect,getEmailUser)
export default router;