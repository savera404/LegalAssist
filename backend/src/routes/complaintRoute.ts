import express from "express";
import { isAdmin, protect } from "../controllers/authController";
import { createComplaint, getAllComplaints, getMyComplaints, updateComplaintStatus } from "../controllers/complaintController";

import { upload } from "../middleware/multerMiddleware";
const router = express.Router();

router
  .route("/")
  .post(protect, upload.array("evidenceFiles", 5), createComplaint)
  .get(protect, isAdmin, getAllComplaints);


router.route("/my").get(protect, getMyComplaints);
router.route("/:id/status").patch(protect, isAdmin, updateComplaintStatus)


export default router;