import express from "express";
import {
  protect,
  adminLogin,
  logout,
  getAllLawyers,
  getLawyerById,
  verifyLawyer,
  isAdmin,
  suspendUser,
} from "../controllers/authController";
// import { getAllComplaints } from "../controllers/complaintController";
const router = express.Router();

//login routes
router.route("/auth/login").post(adminLogin);

//logout route
router.route("/auth/logout").post(logout);

router.get("/lawyers", protect, isAdmin, getAllLawyers);
router.get("/lawyers/:id", protect, isAdmin, getLawyerById);
router.patch("/lawyers/:id/verify", protect, isAdmin, verifyLawyer);
// router.get("/getAllcomplaints", protect, isAdmin, getAllComplaints)
// PUT /admin/users/:role/:id/suspend
router.patch("/suspend/:role/:id", protect, isAdmin, suspendUser);
export default router;
