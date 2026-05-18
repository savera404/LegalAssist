import express from "express";
import {
  initiatePayment,
  verifyRedirect,
  webhookHandler,
} from "../controllers/paymentController";
import { protect } from "../controllers/authController";

const router = express.Router();

// Protected: Client initiates payment
router.post("/create-session", protect, initiatePayment);

// Public: Safepay redirects user here after payment (signature verified server-side)
router.get("/verify-redirect", verifyRedirect);

// Public: Safepay calls this for server-to-server notifications (requires public URL)
router.post("/webhook", webhookHandler);

export default router;
