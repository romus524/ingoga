import axios from "axios";
import { bitnobHeaders } from "./bitnobAuth";
import type {
  BitnobInvoiceRequest,
  BitnobInvoiceResponse,
  MomoPayoutRequest,
  BitnobPayoutResponse,
  MomoNetwork,
} from "../types/bitnob";

// Confirmed base URL: https://bitnob.dev/api-reference/authentication
// states all requests go against https://api.bitnob.com (checked 2026-08-28).
// If you're on a sandbox account, check your dashboard for whether sandbox
// uses this same host with a sandbox key, or a distinct sandbox subdomain —
// the docs page didn't separate the two explicitly.
const BASE_URL = process.env.BITNOB_BASE_URL;

if (!BASE_URL) {
  console.warn(
    "[bitnobClient] BITNOB_BASE_URL is not set — requests will fail",
  );
}

/**
 * Leg 1: create a Lightning invoice for the customer to pay.
 * Bitnob documents this as POST /api/lightning/invoices.
 */
export async function createLightningInvoice(
  req: BitnobInvoiceRequest,
): Promise<BitnobInvoiceResponse> {
  // The signature must be computed over the EXACT string sent as the body.
  // Stringify once, sign that string, send that same string.
  const payload = JSON.stringify(req);

  const { data } = await axios.post<BitnobInvoiceResponse>(
    `${BASE_URL}/api/lightning/invoices`,
    payload,
    { headers: bitnobHeaders(payload) },
  );
  return data;
}

/**
 * Leg 2: once the invoice is confirmed settled (via webhook), trigger the
 * RWF mobile money payout. Bitnob requires a quote, initialization, and
 * finalization before the payout is submitted.
 */
export async function initiateMomoPayout(params: {
  amountRWF: number;
  network: MomoNetwork;
  accountName: string;
  accountNumber: string; // e.g. "+250788123456"
  senderName: string;
  senderAddress: string;
  reference: string;
}): Promise<BitnobPayoutResponse> {
  const callbackUrl = process.env.CALLBACK_URL;
  if (!callbackUrl) {
    throw new Error("CALLBACK_URL is not set — check your .env file");
  }

  const quoteBody = {
    from_asset: "BTC" as const,
    to_currency: "RWF" as const,
    source: "offchain" as const,
    country: "RW" as const,
    settlement_amount: params.amountRWF.toString(),
    reference: params.reference,
    payment_reason: "invoice_payment",
  };
  const quotePayload = JSON.stringify(quoteBody);
  const { data: quoteResponse } = await axios.post<BitnobPayoutResponse>(
    `${BASE_URL}/api/payouts/quotes`,
    quotePayload,
    { headers: bitnobHeaders(quotePayload) },
  );

  const quoteData = quoteResponse.data as {
    quote_id?: string;
    payout?: { quote_id?: string };
  };
  const quoteId = quoteData.quote_id ?? quoteData.payout?.quote_id;
  if (!quoteId) {
    throw new Error("Bitnob quote response did not include quote_id");
  }

  const initializeBody: MomoPayoutRequest = {
    quote_id: quoteId,
    reference: params.reference,
    payment_reason: "invoice_payment",
    callback_url: callbackUrl,
    beneficiary: {
      destination_type: "mobile_money",
      country: "RW",
      network: params.network,
      account_name: params.accountName,
      account_number: params.accountNumber,
      sender: {
        account_name: params.senderName,
        country: "RW" as const,
        address: params.senderAddress,
      },
    },
  };

  const initializePayload = JSON.stringify(initializeBody);
  await axios.post<BitnobPayoutResponse>(
    `${BASE_URL}/api/payouts/${quoteId}/initialize`,
    initializePayload,
    { headers: bitnobHeaders(initializePayload) },
  );

  const { data } = await axios.post<BitnobPayoutResponse>(
    `${BASE_URL}/api/payouts/${quoteId}/finalize`,
    undefined,
    { headers: bitnobHeaders("") },
  );
  return data;
}
