import express from "express";
import { upload } from "../middleware/multerMiddleware";
import {
  getAllVerifiedLawyers,
  createLawyerProfile,
  getLawyerProfile,
  getLawyerProfileByUserId,
  addEducation,
  updateEducation,
  deleteEducation,
  addExperience,
  updateExperience,
  deleteExperience,
  addBio,
  updateBio,
  addProfileImage,
  updateProfileImage,
  deleteProfileImage,
  addCoverImage,
  updateCoverImage,
  deleteCoverImage,
} from "../controllers/lawyerProfileController";
import { protect } from "../controllers/authController";

const router = express.Router();

// Profile routes
router.get("/getVerifiedLawyers", protect, getAllVerifiedLawyers);         
router.get("/", protect, getLawyerProfile);              // Get own profile
router.get("/user/:userId", protect, getLawyerProfileByUserId); // Get profile by userId (public view)
router.post("/create", protect, createLawyerProfile);     // Manual creation (backup)

// Education routes
router.post("/education", protect, addEducation);
router.route("/education/:eduId").patch(protect, updateEducation).delete(protect, deleteEducation);

// Experience routes  
router.post("/experience", protect, addExperience);
router.route("/experience/:expId").patch(protect, updateExperience).delete(protect, deleteExperience);

// Bio routes
router.route("/bio").post(protect, addBio).patch(protect, updateBio);

// Profile image routes - with multer middleware for file uploads
router.route("/profile-image").post(protect, upload.single("profilePic"), addProfileImage).patch(protect, upload.single("profilePic"), updateProfileImage).delete(protect, deleteProfileImage);

// Cover image routes - with multer middleware for file uploads
router.route("/cover-image").post(protect, upload.single("coverPic"), addCoverImage).patch(protect, upload.single("coverPic"), updateCoverImage).delete(protect, deleteCoverImage);

export default router;