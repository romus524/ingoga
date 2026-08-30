import crypto from 'crypto';

/**
 * Bitnob request headers — HMAC signature scheme, confirmed against
 * https://bitnob.dev/api-reference/authentication (checked 2026-08-28).
 *
 * Every request needs four headers: X-Auth-Client, X-Auth-Timestamp,
 * X-Auth-Nonce, X-Auth-Signature. The signature is HMAC-SHA256 over
 * `${CLIENT_ID}:${TIMESTAMP}:${NONCE}:${PAYLOAD}` (colon-separated, exact
 * order), keyed with CLIENT_SECRET, hex-encoded. PAYLOAD is the exact JSON
 * body string being sent — for GET requests or bodyless requests, use ''.
 *
 * IMPORTANT: pass the *exact same string* you send as the request body.
 * JSON.stringify(body) must match byte-for-byte, or the signature won't
 * verify server-side even though the data is "the same."
 */
export function bitnobHeaders(payload: string = ''): Record<string, string> {
  const clientId = process.env.BITNOB_CLIENT_ID;
  const clientSecret = process.env.BITNOB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error(
      'BITNOB_CLIENT_ID and BITNOB_CLIENT_SECRET must both be set — check your .env file'
    );
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const nonce = crypto.randomBytes(16).toString('hex');

  const message = `${clientId}:${timestamp}:${nonce}:${payload}`;
  const signature = crypto
    .createHmac('sha256', clientSecret)
    .update(message)
    .digest('hex');

  return {
    'Content-Type': 'application/json',
    'X-Auth-Client': clientId,
    'X-Auth-Timestamp': timestamp,
    'X-Auth-Nonce': nonce,
    'X-Auth-Signature': signature,
  };
}