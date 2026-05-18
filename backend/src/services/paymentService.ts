import { Safepay } from "@sfpy/node-sdk";

interface TrackerRequest {
  amount: number;
  currency: string;
  order_id: string;
  success_url: string;
  cancel_url: string;
}

export class PaymentService {
  private static safepayInstance: Safepay | null = null;

  private static getSafepayClient(): Safepay {
    if (!this.safepayInstance) {
      this.safepayInstance = new Safepay({
        environment: (process.env.NODE_ENV === "production" ? "production" : "sandbox") as any,
        apiKey: process.env.SAFEPAY_API_KEY || "",
        v1Secret: process.env.SAFEPAY_V1_SECRET || "",
        webhookSecret: process.env.SAFEPAY_WEBHOOK_SECRET || "",
      });
    }
    return this.safepayInstance;
  }

  static async createTracker(payload: TrackerRequest) {
    if (!process.env.SAFEPAY_API_KEY) {
      const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
      console.log("[PaymentService] No API key found — using mock checkout.");
      return { checkout_url: `${frontendUrl}/payment-mock/${payload.order_id}` };
    }

    const safepay = this.getSafepayClient();

    const { token } = await safepay.payments.create({
      amount: payload.amount,
      currency: payload.currency as "PKR" | "USD",
    });

    const checkout_url = safepay.checkout.create({
      token,
      orderId: payload.order_id,
      cancelUrl: payload.cancel_url,
      redirectUrl: payload.success_url,
      source: "custom",
      webhooks: true,
    });

    return { checkout_url };
  }

  /**
   * Verify the signature Safepay appends to the redirect URL.
   * This is the primary verification method for localhost development.
   */
  static async verifyRedirectSignature(req: any): Promise<boolean> {
    if (process.env.NODE_ENV === "development" || !process.env.SAFEPAY_V1_SECRET) {
      console.warn("[PaymentService] Skipping redirect verification in Development Mode.");
      return true;
    }
    try {
      const safepay = this.getSafepayClient();
      return safepay.verify.signature(req);
    } catch (error) {
      console.error("[PaymentService] Redirect verification error:", error);
      return false;
    }
  }

  /**
   * Verify the webhook signature for server-to-server notifications.
   * Requires a public URL — backup method for production.
   */
  static async verifyWebhook(req: any): Promise<boolean> {
    if (process.env.NODE_ENV === "development" || !process.env.SAFEPAY_WEBHOOK_SECRET) {
      console.warn("[PaymentService] Skipping webhook verification in Development Mode.");
      return true;
    }
    try {
      const safepay = this.getSafepayClient();
      return await safepay.verify.webhook(req);
    } catch (error) {
      console.error("[PaymentService] Webhook verification error:", error);
      return false;
    }
  }
}
