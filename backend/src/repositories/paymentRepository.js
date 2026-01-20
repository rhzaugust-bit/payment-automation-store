import { promises as fs } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { config } from '../config/env.js';
import { logger } from '../lib/logger.js';
import { PaymentStatus } from '../domain/paymentStatus.js';

const dataFile = resolve(config.paymentsDataPath);
const payments = new Map();

async function ensureDataFile() {
  await mkdir(dirname(dataFile), { recursive: true });
  try {
    const content = await fs.readFile(dataFile, 'utf8');
    if (content.trim().length === 0) {
      return;
    }

    for (const line of content.split('\n')) {
      if (!line.trim()) continue;
      try {
        const record = JSON.parse(line);
        payments.set(record.id, record);
      } catch (error) {
        logger.error({ event: 'repository_load_error', error, line }, 'Falha ao carregar linha de pagamento');
      }
    }
  } catch (error) {
    if (error.code === 'ENOENT') {
      await fs.writeFile(dataFile, '', 'utf8');
    } else {
      throw error;
    }
  }
}

await ensureDataFile();

async function appendRecord(record) {
  await fs.appendFile(dataFile, `${JSON.stringify(record)}\n`, 'utf8');
}

export async function createPayment({ amount, currency, description, payer }) {
  const payment = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    amount,
    currency,
    description,
    payer,
    status: PaymentStatus.PENDING,
    history: []
  };

  payments.set(payment.id, payment);
  await appendRecord(payment);

  logger.info({ event: 'payment_created', paymentId: payment.id, amount, currency }, 'Pagamento criado no repositório');

  return payment;
}

export async function updatePayment(id, updates) {
  const current = payments.get(id);
  if (!current) {
    throw new Error(`Pagamento ${id} não encontrado`);
  }

  const updated = {
    ...current,
    ...updates,
    updatedAt: new Date().toISOString(),
    history: [
      ...current.history,
      {
        timestamp: new Date().toISOString(),
        changes: updates
      }
    ]
  };

  payments.set(id, updated);
  await appendRecord(updated);

  logger.info({ event: 'payment_updated', paymentId: id, updates }, 'Pagamento atualizado no repositório');

  return updated;
}

export function getPaymentById(id) {
  return payments.get(id) ?? null;
}

export function getPaymentByPixTxid(txid) {
  for (const payment of payments.values()) {
    if (payment.methodDetails?.pix?.txid === txid) {
      return payment;
    }
  }
  return null;
}

export function getPaymentByBoletoChargeId(chargeId) {
  for (const payment of payments.values()) {
    if (payment.references?.boleto?.chargeId === chargeId) {
      return payment;
    }
  }
  return null;
}

export function listPayments() {
  return Array.from(payments.values());
}
