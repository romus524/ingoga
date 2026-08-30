import { Router, Request, Response } from "express";
import { createLightningInvoice } from "../services/bitnobClient";
import { savePayoutIntent } from "../services/payoutIntentStore";

const router = Router();

// POST /api/invoices
// Body: {
//   satoshis: number, customer_id?: string, description?: string,
//   payout: { amountRWF, network, accountName, accountNumber, senderName, senderAddress }
// }
// `payout` is optional — omit it if you just want a bare Lightning invoice
// with no MoMo leg attached.
router.post("/", async (req: Request, res: Response) => {
  const { satoshis, customer_id, description, payout } = req.body ?? {};

  if (!satoshis) {
    return res.status(400).json({
      status: false,
      message: "satoshis are required",
    });
  }

  const reference = `ln-momo-${Date.now()}`;

  try {
    const invoice = await createLightningInvoice({
      ...(customer_id ? { customer_id } : {}),
      amount: satoshis,
      description: description ?? "SaccoChain Lightning to MoMo demo",
      expiry: 3600,
      reference,
    });

    if (payout) {
      savePayoutIntent(reference, payout);
    }

    return res.status(201).json(invoice);
  } catch (err: any) {
    console.error(
      "[invoices] create failed:",
      err.response?.data ?? err.message,
    );
    return res.status(502).json({
      status: false,
      message: "Failed to create invoice",
      detail: err.response?.data ?? err.message,
    });
  }
});

export default router;
