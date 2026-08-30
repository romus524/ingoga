"use client";

import { FormEvent, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import type { CreateInvoiceResponse, MomoNetwork } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";
type Screen = "landing" | "form" | "invoice" | "error";

export default function TransactpayScreen() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [invoice, setInvoice] = useState<CreateInvoiceResponse["data"] | null>(null);
  const [satoshis, setSatoshis] = useState(5000);
  const [customerId, setCustomerId] = useState("");
  const [amountRWF, setAmountRWF] = useState(5000);
  const [network, setNetwork] = useState<MomoNetwork>("mtn");
  const [accountName, setAccountName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setErrorMsg("");
    try {
      const response = await fetch(`${API_BASE}/api/invoices`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ satoshis, ...(customerId.trim() ? { customer_id: customerId.trim() } : {}), description: "Ingoga Transactpay Bitcoin to Rwandan Franc transfer", payout: { amountRWF, network, accountName, accountNumber, senderName: "Ingoga Transactpay", senderAddress: "Kigali, Rwanda" } }),
      });
      const result: CreateInvoiceResponse = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message ?? "We could not create your invoice.");
      setInvoice(result.data); setScreen("invoice");
    } catch (error: unknown) { setErrorMsg(error instanceof Error ? error.message : "We could not create your invoice."); setScreen("error"); }
    finally { setLoading(false); }
  }

  return <main className="min-h-screen overflow-hidden bg-[#f4f7f5] text-[#12231d]">
    <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-6 lg:px-8">
      <button className="brand-mark" onClick={() => setScreen("landing")} aria-label="Ingoga Transactpay home"><span className="brand-symbol">i</span><span>Ingoga <em>Transactpay</em></span></button>
      <button onClick={() => setScreen("form")} className="nav-cta">Start a transfer <span aria-hidden>↗</span></button>
    </nav>
    {screen === "landing" && <Landing onStart={() => setScreen("form")} />}
    {screen === "form" && <TransferForm loading={loading} satoshis={satoshis} setSatoshis={setSatoshis} customerId={customerId} setCustomerId={setCustomerId} amountRWF={amountRWF} setAmountRWF={setAmountRWF} network={network} setNetwork={setNetwork} accountName={accountName} setAccountName={setAccountName} accountNumber={accountNumber} setAccountNumber={setAccountNumber} handleSubmit={handleSubmit} onBack={() => setScreen("landing")} />}
    {screen === "invoice" && invoice && <InvoiceView invoice={invoice} onBack={() => setScreen("landing")} />}
    {screen === "error" && <section className="mx-auto max-w-xl px-5 pb-24 pt-20 lg:px-8"><div className="error-panel"><span className="error-icon">!</span><p className="eyebrow"><span /> Transfer paused</p><h2>We couldn&apos;t create that invoice.</h2><p>{errorMsg}</p><button onClick={() => setScreen("form")} className="primary-cta">Try again <span aria-hidden>↗</span></button></div></section>}
    <footer className="mx-auto flex w-full max-w-6xl flex-col gap-2 border-t border-[#dce6e0] px-5 py-6 text-xs text-[#668078] sm:flex-row sm:justify-between lg:px-8"><span>© 2026 Ingoga Transactpay</span><span>Built for faster Rwandan payments</span></footer>
  </main>;
}

function Landing({ onStart }: { onStart: () => void }) {
  const useCases = [["01", "Family support", "Send help home without the usual maze."], ["02", "Education", "Make important payments from anywhere."], ["03", "Business", "Keep cross-border work moving."], ["04", "Emergencies", "A faster route when timing matters."]];
  return <><section className="mx-auto grid w-full max-w-6xl gap-12 px-5 pb-20 pt-10 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:px-8 lg:pb-28 lg:pt-20"><div className="reveal-up"><p className="eyebrow"><span /> Rwanda&apos;s Bitcoin to MoMo bridge</p><h1>Move value home.<br /><span>Simply.</span></h1><p className="hero-copy">Turn Bitcoin into Rwandan francs through a clear, secure transfer flow built for family, business, and everyday life.</p><div className="flex flex-wrap items-center gap-3"><button onClick={onStart} className="primary-cta">Send Bitcoin to MoMo <span aria-hidden>↗</span></button><span className="secure-note"><span className="dot" /> Secure settlement</span></div></div><div className="hero-panel reveal-up delay-1"><div className="panel-topline"><span>LIVE TRANSFER ROUTE</span><span className="live-pill"><i /> Online</span></div><div className="route-card"><div className="route-node"><span className="coin btc">₿</span><div><small>From</small><strong>Bitcoin</strong></div></div><div className="route-line">↗</div><div className="route-node"><span className="coin momo">R₣</span><div><small>To</small><strong>Rwandan Franc</strong></div></div></div><div className="panel-metric"><span>Typical destination</span><strong>+250 78•• ••9625</strong></div><div className="panel-footer"><span>Powered by Lightning</span><span>RWF settlement</span></div></div></section><section className="border-y border-[#dce6e0] bg-white/60"><div className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-8 px-5 py-8 sm:grid-cols-4 lg:px-8"><Metric value="92%" label="financial inclusion" /><Metric value="77%" label="mobile-money usage" /><Metric value="$517M" label="Rwanda remittances in 2024" /><Metric value="24/7" label="always-on settlement" /></div></section><section className="mx-auto w-full max-w-6xl px-5 py-20 lg:px-8 lg:py-28"><div className="mb-10 max-w-xl"><p className="eyebrow"><span /> Built for real life</p><h2>Money should move at the speed of need.</h2></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{useCases.map(([number, title, copy]) => <article className="use-card" key={number}><span>{number}</span><h3>{title}</h3><p>{copy}</p></article>)}</div></section></>;
}

function Metric({ value, label }: { value: string; label: string }) { return <div><strong className="metric-value">{value}</strong><span className="metric-label">{label}</span></div>; }

type TransferProps = { loading: boolean; satoshis: number; setSatoshis: (value: number) => void; customerId: string; setCustomerId: (value: string) => void; amountRWF: number; setAmountRWF: (value: number) => void; network: MomoNetwork; setNetwork: (value: MomoNetwork) => void; accountName: string; setAccountName: (value: string) => void; accountNumber: string; setAccountNumber: (value: string) => void; handleSubmit: (event: FormEvent<HTMLFormElement>) => void; onBack: () => void; };

function TransferForm(props: TransferProps) { return <section className="mx-auto max-w-3xl px-5 pb-24 pt-10 lg:px-8 lg:pt-16"><button onClick={props.onBack} className="back-link">← Back to overview</button><div className="mb-10 mt-8"><p className="eyebrow"><span /> New transfer</p><h2>Set your destination.</h2><p className="section-copy">We&apos;ll create a Lightning invoice and route the settled value to your Rwandan mobile wallet.</p></div><div className="progress-strip"><div className="progress-step"><span>01</span><div><strong>Create request</strong><small>Set your RWF destination</small></div></div><div className="progress-step"><span>02</span><div><strong>Pay with Bitcoin</strong><small>Scan the Lightning QR</small></div></div><div className="progress-step"><span>03</span><div><strong>Receive RWF</strong><small>Settlement to your MoMo wallet</small></div></div></div><form onSubmit={props.handleSubmit} className="transfer-form"><div className="form-section"><div className="section-heading"><span>01</span><div><h3>Bitcoin payment</h3><p>Choose the amount you&apos;ll pay from Wallet of Satoshi.</p></div></div><label>Amount in satoshis<input type="number" required min={1} value={props.satoshis} onChange={(event) => props.setSatoshis(Number(event.target.value))} inputMode="numeric" /></label><label>Customer ID <small>Optional, use a Bitnob UUID</small><input type="text" value={props.customerId} onChange={(event) => props.setCustomerId(event.target.value)} placeholder="Leave empty for a one-time transfer" /></label></div><div className="form-section"><div className="section-heading"><span>02</span><div><h3>MoMo destination</h3><p>Rwanda supports MTN and Airtel mobile money.</p></div></div><div className="form-grid"><label>Receive amount (RWF)<input type="number" required min={100} max={10000000} value={props.amountRWF} onChange={(event) => props.setAmountRWF(Number(event.target.value))} inputMode="numeric" /></label><label>Network<select value={props.network} onChange={(event) => props.setNetwork(event.target.value as MomoNetwork)}><option value="mtn">MTN</option><option value="airtel">Airtel</option></select></label></div><label>Account name<input type="text" required value={props.accountName} onChange={(event) => props.setAccountName(event.target.value)} autoComplete="name" /></label><label>MoMo phone number<input type="tel" required pattern="^\+?250[27]\d{8}$" placeholder="+250788123456" value={props.accountNumber} onChange={(event) => props.setAccountNumber(event.target.value)} autoComplete="tel" /></label></div><button type="submit" disabled={props.loading} className="submit-cta">{props.loading ? "Preparing your invoice..." : "Create secure payment request"}<span aria-hidden>↗</span></button><p className="form-footnote">Your invoice is created on Bitnob&apos;s live Lightning network. Polar regtest cannot pay it.</p></form></section>; }

function InvoiceView({ invoice, onBack }: { invoice: CreateInvoiceResponse["data"]; onBack: () => void }) { return <section className="mx-auto max-w-4xl px-5 pb-24 pt-10 lg:px-8 lg:pt-16"><button onClick={onBack} className="back-link">← Start over</button><div className="mb-8 mt-8"><p className="eyebrow"><span /> Payment request ready</p><h2>Pay, then we&apos;ll handle the rest.</h2><p className="section-copy">Scan this code with a live-network Lightning wallet. Your MoMo payout begins after Bitnob confirms settlement.</p></div><div className="invoice-layout"><div className="qr-panel"><div className="status-badge"><i /> Awaiting payment</div><div className="qr-frame"><QRCodeSVG value={invoice.request} size={260} level="M" marginSize={2} aria-label="QR code for the Lightning invoice" /></div><p>Scan with Wallet of Satoshi or another live-network wallet.</p></div><div className="invoice-details"><div className="timeline"><div className="timeline-step"><span className="active">✓</span><div><strong>Create request</strong><small>Invoice created successfully</small></div></div><div className="timeline-step"><span>02</span><div><strong>Pay with Bitcoin</strong><small>Waiting for payment</small></div></div><div className="timeline-step"><span>03</span><div><strong>Receive RWF</strong><small>Waiting for settlement</small></div></div></div><div className="invoice-string"><small>BOLT11 invoice</small><code>{invoice.request}</code></div><div className="live-warning">Payment updates depend on the backend webhook. Keep this page open while Bitnob processes your transfer.</div></div></div></section>; }
