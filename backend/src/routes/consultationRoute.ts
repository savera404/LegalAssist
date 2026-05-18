import express from "express"
import { acceptConsultation, completeConsultation, rejectConsultation, requestConsultation, getLawyerConsultations, getClientConsultations   } from "../controllers/consultationController";
import { protect } from "../controllers/authController";
const router = express.Router();

router.route("/request").post(protect, requestConsultation);
router.route("/:id/accept").patch(protect, acceptConsultation);
router.route("/:id/reject").patch(protect, rejectConsultation);
router.route("/:id/complete").patch(protect, completeConsultation);
router.get("/lawyer",protect, getLawyerConsultations);

router.get("/client", protect, getClientConsultations);


export default router;