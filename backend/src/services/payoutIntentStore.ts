import type { MomoNetwork } from '../types/bitnob';

export interface PayoutIntent {
  amountRWF: number;
  network: MomoNetwork;
  accountName: string;
  accountNumber: string;
  senderName: string;
  senderAddress: string;
}

/**
 * Demo-only in-memory store. A real deployment needs a database (or at
 * minimum a persisted key-value store) so intents survive a server restart
 * and can't be lost between invoice creation and webhook delivery.
 */
const intents = new Map<string, PayoutIntent>();

export function savePayoutIntent(reference: string, intent: PayoutIntent): void {
  intents.set(reference, intent);
}

export function getPayoutIntent(reference: string): PayoutIntent | undefined {
  return intents.get(reference);
}

export function clearPayoutIntent(reference: string): void {
  intents.delete(reference);
}
