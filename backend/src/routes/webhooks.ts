import { Router, Request, Response } from "express";
import { initiateMomoPayout } from "../services/bitnobClient";
import {
  getPayoutIntent,
  clearPayoutIntent,
} from "../services/payoutIntentStore";
import type { BitnobWebhookEvent } from "../types/bitnob";

const router = Router();

// POST /api/webhooks/bitnob
// Bitnob calls this when a Lightning invoice settles (and again for payout
// status updates).
router.post("/bitnob", async (req: Request, res: Response) => {
  const event = req.body as BitnobWebhookEvent;

  console.log("[webhook] received:", JSON.stringify(event));

  // TODO before production: verify this request actually came from Bitnob
  // (signature header check) before acting on it. Skipped here for the
  // hackathon demo — do not ship this endpoint unverified.

  const reference = event?.data?.reference;
  const eventName = event?.event?.toLowerCase() ?? "";
  const eventStatus = event?.data?.status?.toLowerCase() ?? "";
  const paymentChain = String(event?.data?.chain ?? "").toLowerCase();
  const isInvoiceSettled =
    (eventName === "deposit.success" && paymentChain === "lightning") ||
    (eventName.includes("lightning") &&
      eventName.includes("received") &&
      eventName.includes("success")) ||
    (eventName.includes("invoice") &&
      ["settled", "paid", "success"].includes(eventStatus));

  if (!isInvoiceSettled || !reference) {
    console.log("[webhook] event ignored:", {
      event: event?.event,
      status: event?.data?.status,
      reference,
    });
    return res.sendStatus(200);
  }

  const intent = getPayoutIntent(reference);
  if (!intent) {
    console.warn(
      `[webhook] settled invoice ${reference} has no payout intent — skipping`,
    );
    return res.sendStatus(200);
  }

  try {
    const payoutResult = await initiateMomoPayout({
      ...intent,
      reference: `payout-${reference}`,
    });
    console.log("[webhook] payout triggered:", payoutResult);
    clearPayoutIntent(reference);
  } catch (err: any) {
    console.error(
      "[webhook] payout failed:",
      err.response?.data ?? err.message,
    );
    // Don't clear the intent — worth retrying or investigating manually.
  }

  return res.sendStatus(200);
});

export default router;
