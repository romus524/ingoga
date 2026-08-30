# SaccoChain — Lightning → MoMo Bridge

Hackathon demo: customer pays a Lightning invoice → on settlement, a webhook
triggers an RWF payout to a Rwandan mobile money account (MTN/Airtel) via
Bitnob.

## Structure

```
backend/    Express + TypeScript API (invoice creation, webhook, Bitnob client)
frontend/   Next.js (App Router + Tailwind) — demo UI
```

## Status / what's verified vs. assumed

**Verified** (against Bitnob's own docs during development):
- Rwanda mobile money payout body schema (`destination_type: mobile_money`,
  `network: mtn|airtel`, phone regex `^\+?250[27]\d{8}$`, RWF limits 100–10,000,000)

**Not yet verified — confirm before demoing live:**
- Exact sandbox base URL (`BITNOB_BASE_URL` in `.env`)
- Whether the payout endpoint is `POST /api/payouts` or the older
  `/api/v1/wallets/payout/initialize`
- Bitnob's auth header scheme (assumed Bearer token — check dashboard docs)
- Webhook event payload shape (assumed `event`, `data.status`, `data.reference`)

Run a real sandbox call early and adjust `backend/src/services/bitnobClient.ts`
and `backend/src/routes/webhooks.ts` to match what actually comes back.

## Running locally

### Backend
```bash
cd backend
cp .env.example .env   # fill in your real Bitnob sandbox key
npm install
npm run dev             # http://localhost:4000
```

### Frontend
```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev             # http://localhost:3000
```

### Webhook testing locally
Bitnob needs a public URL to call your webhook. Use ngrok:
```bash
ngrok http 4000
```
Then set `CALLBACK_URL` in `backend/.env` to the ngrok URL + `/api/webhooks/bitnob`,
and register that same URL in your Bitnob dashboard's webhook settings.
