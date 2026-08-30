export type MomoNetwork = "mtn" | "airtel";

export interface PayoutDetails {
  amountRWF: number;
  network: MomoNetwork;
  accountName: string;
  accountNumber: string;
  senderName: string;
  senderAddress: string;
}

export interface CreateInvoiceResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
    request: string; // BOLT11 invoice string
    amount_sat: string;
    status: string;
    [key: string]: unknown;
  };
}
