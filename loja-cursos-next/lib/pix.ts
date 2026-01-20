import crypto from 'crypto';

const FIVE_MINUTES = 5 * 60 * 1000;

export interface PixChargeInput {
  courseId: string;
  courseTitle: string;
  amount: number;
}

export interface PixCharge {
  id: string;
  txid: string;
  amount: number;
  copiaECola: string;
  qrCodeSvg: string;
  expiresAt: string;
}

export function createTxId() {
  return crypto.randomUUID().replace(/-/g, '').slice(0, 32);
}

export function buildPixPayload(txid: string, amount: number, description: string) {
  const value = amount.toFixed(2);
  const base = `00020126580014BR.GOV.BCB.PIX0114+55119999999952040000530398654${value.length}${value}5802BR5925Aurora Academy Cursos6010Sao Paulo62070503***6304`;
  return `${base}${txid}`;
}

export function generatePixSvg(payload: string, amount: number) {
  const escapedPayload = payload.replace(/&/g, '&amp;');
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="320" height="320" viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg">
  <rect width="320" height="320" rx="28" fill="url(#grad)" />
  <defs>
    <linearGradient id="grad" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0%" stop-color="#0f172a" />
      <stop offset="100%" stop-color="#1e293b" />
    </linearGradient>
  </defs>
  <text x="50%" y="45%" fill="#f8fafc" font-family="SF Pro Display, -apple-system, sans-serif" font-size="20" text-anchor="middle">
    Pix QR Dinâmico
  </text>
  <text x="50%" y="58%" fill="#38bdf8" font-family="SF Pro Display, -apple-system, sans-serif" font-size="26" font-weight="600" text-anchor="middle">
    R$ ${amount.toFixed(2)}
  </text>
  <text x="50%" y="72%" fill="#e2e8f0" font-family="SF Pro Text, -apple-system, sans-serif" font-size="12" text-anchor="middle">
    ${escapedPayload.slice(0, 48)}
  </text>
</svg>`;
}

export function buildPixCharge({ courseId, courseTitle, amount }: PixChargeInput): PixCharge {
  const txid = createTxId();
  const copiaECola = buildPixPayload(txid, amount, courseTitle);
  const qrCodeSvg = generatePixSvg(copiaECola, amount);
  const now = Date.now();

  return {
    id: crypto.randomUUID(),
    txid,
    amount,
    copiaECola,
    qrCodeSvg,
    expiresAt: new Date(now + FIVE_MINUTES).toISOString()
  };
}
