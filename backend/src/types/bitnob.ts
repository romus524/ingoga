export type MomoNetwork = "mtn" | "airtel";

export interface MomoSender {
  account_name: string;
  country: "RW";
  address: string;
}

export interface MomoPayoutRequest {
  quote_id: string;
  reference: string;
  payment_reason: string;
  callback_url: string;
  beneficiary: {
    destination_type: "mobile_money";
    country: "RW";
    network: MomoNetwork;
    account_name: string;
    account_number: string;
    sender: MomoSender;
  };
}

export interface BitnobInvoiceRequest {
  customer_id?: string;
  amount: number;
  description: string;
  expiry: number;
  reference: string;
}

export interface BitnobInvoiceResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
    request: string; // the BOLT11 invoice string
    amount_sat: string;
    status: "pending" | "paid" | "expired" | "failed";
    [key: string]: unknown;
  };
}

export interface BitnobPayoutResponse {
  success: boolean;
  message: string;
  data: Record<string, unknown>;
}

// Shape Bitnob sends to your webhook on payment/payout events.
// UNVERIFIED — confirm the real field names against a live webhook payload
// or Bitnob's webhook docs before relying on this in production logic.
export interface BitnobWebhookEvent {
  event: string; // e.g. 'lightninginvoice.settled', 'payout.success'
  data: {
    id: string;
    reference?: string;
    status?: string;
    [key: string]: unknown;
  };
}
