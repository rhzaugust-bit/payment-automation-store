import { Payment, PaymentStatus } from '@/types/payment';
import { PixCharge, buildPixCharge } from './pix';

interface StoredCharge extends PixCharge {
  courseId: string;
  courseTitle: string;
  status: PaymentStatus;
  createdAt: string;
  updatedAt: string;
}

const charges = new Map<string, StoredCharge>();
const timers = new Map<string, NodeJS.Timeout>();

function scheduleAutoConfirmation(id: string) {
  if (timers.has(id)) {
    clearTimeout(timers.get(id)!);
  }

  const timeout = setTimeout(() => {
    const charge = charges.get(id);
    if (!charge) return;
    if (charge.status !== 'pending') return;

    charges.set(id, {
      ...charge,
      status: 'confirmed',
      updatedAt: new Date().toISOString()
    });
    timers.delete(id);
  }, 15_000);

  timers.set(id, timeout);
}

export function createCharge(courseId: string, courseTitle: string, amount: number) {
  const charge = buildPixCharge({ courseId, courseTitle, amount });
  const stored: StoredCharge = {
    ...charge,
    courseId,
    courseTitle,
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  charges.set(charge.id, stored);
  scheduleAutoConfirmation(charge.id);
  return stored;
}

export function getCharge(id: string) {
  return charges.get(id) ?? null;
}

export function updateChargeStatus(id: string, status: PaymentStatus) {
  const charge = charges.get(id);
  if (!charge) return null;
  if (timers.has(id)) {
    clearTimeout(timers.get(id)!);
    timers.delete(id);
  }
  const updated: StoredCharge = {
    ...charge,
    status,
    updatedAt: new Date().toISOString()
  };
  charges.set(id, updated);
  return updated;
}

export function listCharges() {
  return Array.from(charges.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function toPayment(charge: StoredCharge): Payment {
  return {
    id: charge.id,
    courseId: charge.courseId,
    courseTitle: charge.courseTitle,
    amount: charge.amount,
    method: 'pix',
    status: charge.status,
    pix: {
      txid: charge.txid,
      copiaECola: charge.copiaECola,
      qrCodeSvg: charge.qrCodeSvg,
      expiresAt: charge.expiresAt
    },
    createdAt: charge.createdAt,
    updatedAt: charge.updatedAt
  };
}
