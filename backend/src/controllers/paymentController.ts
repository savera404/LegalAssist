import { Request, Response, NextFunction } from "express";
import Payment from "../models/paymentModel";
import Consultation from "../models/consultaionModel";
import { PaymentService } from "../services/paymentService";
import asyncErrorHandler from "../utils/asyncErrorHandler";
import { CustomError } from "../utils/customError";

/**
 * Initiate Payment Flow
 */
export const initiatePayment = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?.id;
    const { consultationId } = req.body;
    const AMOUNT = 2000; // Fixed amount in PKR

    const consultation = await Consultation.findById(consultationId);
    if (!consultation) return next(new CustomError("Consultation not found", 404));
    if (consultation.clientId.toString() !== userId) {
      return next(new CustomError("Access denied", 403));
    }

    const payment = await Payment.create({
      consultationId,
      userId,
      lawyerId: consultation.lawyerId,
      amount: AMOUNT,
      status: "pending",
    });

    try {
      const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:5000";
      const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";

      const { checkout_url } = await PaymentService.createTracker({
        amount: AMOUNT,
        currency: "PKR",
        order_id: payment._id.toString(),
        // Safepay appends signature params to this URL, backend verifies & then redirects
        success_url: `${BACKEND_URL}/api/payments/verify-redirect`,
        cancel_url: `${FRONTEND_URL}/chat`,
      });

      payment.checkoutUrl = checkout_url;
      await payment.save();

      res.status(200).json({ status: "success", checkoutUrl: checkout_url });
    } catch (error: any) {
      console.error("[Payment] Initiation Error:", error.message);
      return next(new CustomError(error.message, 502));
    }
  }
);

/**
 * Verify payment after Safepay redirects user back to success page.
 * Safepay appends query params to the redirect URL which contain a signature.
 * We verify this signature to confirm the payment is genuine.
 */
export const verifyRedirect = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    console.log("[Payment] Verifying redirect from Safepay:", req.query);

    // Verify the signature in the redirect URL using the SDK
    const isValid = await PaymentService.verifyRedirectSignature(req);
    if (!isValid) {
      console.error("[Payment] Redirect signature invalid.");
      return next(new CustomError("Payment verification failed", 400));
    }

    // The order_id is appended to the redirect URL by Safepay as a query param
    const order_id = req.query.order_id as string;
    if (!order_id) {
      return next(new CustomError("Missing order_id in redirect", 400));
    }

    const payment = await Payment.findById(order_id);
    if (!payment) return next(new CustomError("Payment record not found", 404));

    // Prevent double processing
    if (payment.status === "paid") {
      return res.status(200).json({ status: "success", message: "Already verified" });
    }

    payment.status = "paid";
    await payment.save();

    const consultation = await Consultation.findById(payment.consultationId);
    if (consultation) {
      consultation.paymentStatus = "paid";
      consultation.paymentRequired = false;
      await consultation.save();

      console.log(`[Payment] Consultation ${consultation._id} unlocked.`);

      // Notify connected clients in real-time
      if ((req as any).io && consultation.chatRoomId) {
        (req as any).io
          .to(consultation.chatRoomId.toString())
          .emit("payment_success", {
            consultationId: consultation._id,
            paymentStatus: "paid",
          });
      }
    }

    res.redirect(
      `${process.env.FRONTEND_URL || "http://localhost:3000"}/payment-success?consultationId=${payment.consultationId}`
    );
  }
);

/**
 * Webhook Handler for Safepay server-to-server notifications.
 * This is the secondary/backup method — works only with a public URL.
 */
export const webhookHandler = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    console.log("[Webhook] Safepay Notification Received");

    const isValid = await PaymentService.verifyWebhook(req);
    if (!isValid) {
      return next(new CustomError("Invalid webhook signature", 401));
    }

    const { order_id, status, transaction_id } = req.body;

    const payment = await Payment.findById(order_id);
    if (!payment) return res.status(404).send("Payment not found");

    if ((status === "success" || status === "completed") && payment.status !== "paid") {
      payment.status = "paid";
      payment.transactionId = transaction_id;
      await payment.save();

      const consultation = await Consultation.findById(payment.consultationId);
      if (consultation) {
        consultation.paymentStatus = "paid";
        consultation.paymentRequired = false;
        await consultation.save();

        if ((req as any).io && consultation.chatRoomId) {
          (req as any).io
            .to(consultation.chatRoomId.toString())
            .emit("payment_success", {
              consultationId: consultation._id,
              paymentStatus: "paid",
            });
        }
      }
    }

    res.status(200).send("OK");
  }
);
