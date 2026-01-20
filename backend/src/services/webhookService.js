import { PaymentStatus } from '../domain/paymentStatus.js';
import { logger } from '../lib/logger.js';
import { getPaymentByPixTxid, getPaymentByBoletoChargeId } from '../repositories/paymentRepository.js';
import { updatePaymentStatus } from './paymentService.js';

function normalizePixEvents(payload) {
  if (!payload?.pix || !Array.isArray(payload.pix)) {
    return [];
  }

  return payload.pix.map((entry) => ({
    txid: entry.txid,
    endToEndId: entry.endToEndId ?? entry.endtoendid,
    value: entry.valor ?? entry.value,
    timestamp: entry.horario ?? entry.created_at,
    payer: entry.pagador ?? entry.payer
  }));
}

function normalizeChargeEvent(payload) {
  if (!payload?.data) {
    return null;
  }

  const { charge_id: chargeId, status, total, payment: paymentInfo } = payload.data;
  return {
    chargeId,
    status,
    total,
    paymentInfo
  };
}

async function handlePixEvent(event) {
  const payment = getPaymentByPixTxid(event.txid);
  if (!payment) {
    logger.warn({ event: 'webhook_pix_payment_not_found', txid: event.txid }, 'Pagamento não encontrado para TXID informado');
    return;
  }

  if (payment.status === PaymentStatus.CONFIRMED) {
    logger.info({ event: 'webhook_pix_already_confirmed', paymentId: payment.id }, 'Pagamento Pix já estava confirmado');
    return;
  }

  await updatePaymentStatus(payment.id, PaymentStatus.CONFIRMED, {
    source: 'pix_webhook',
    endToEndId: event.endToEndId,
    receivedAmount: event.value,
    receivedAt: event.timestamp,
    payer: event.payer
  });
}

async function handleChargeEvent(event) {
  const payment = getPaymentByBoletoChargeId(event.chargeId);
  if (!payment) {
    logger.warn({ event: 'webhook_boleto_payment_not_found', chargeId: event.chargeId }, 'Pagamento não encontrado para charge_id informado');
    return;
  }

  const statusMap = {
    paid: PaymentStatus.CONFIRMED,
    settled: PaymentStatus.CONFIRMED,
    waiting: PaymentStatus.AWAITING_PAYMENT,
    unpaid: PaymentStatus.FAILED,
    canceled: PaymentStatus.FAILED,
    expired: PaymentStatus.EXPIRED
  };

  const mappedStatus = statusMap[event.status?.toLowerCase()];

  if (!mappedStatus) {
    logger.warn({ event: 'webhook_boleto_unknown_status', status: event.status }, 'Status de boleto desconhecido recebido');
    return;
  }

  if (payment.status === mappedStatus) {
    logger.info({ event: 'webhook_boleto_status_unchanged', paymentId: payment.id, status: mappedStatus }, 'Status de boleto já estava atualizado');
    return;
  }

  await updatePaymentStatus(payment.id, mappedStatus, {
    source: 'boleto_webhook',
    chargeId: event.chargeId,
    status: event.status,
    total: event.total,
    paymentInfo: event.paymentInfo
  });
}

export async function processEfipayWebhook(payload) {
  const pixEvents = normalizePixEvents(payload);
  const chargeEvent = normalizeChargeEvent(payload);

  if (pixEvents.length === 0 && !chargeEvent) {
    logger.warn({ event: 'webhook_unhandled_payload' }, 'Payload de webhook não suportado');
    return;
  }

  logger.info({ event: 'webhook_received', pixEvents: pixEvents.length, hasCharge: Boolean(chargeEvent) }, 'Webhook Efí recebido');

  for (const pixEvent of pixEvents) {
    // eslint-disable-next-line no-await-in-loop
    await handlePixEvent(pixEvent);
  }

  if (chargeEvent) {
    await handleChargeEvent(chargeEvent);
  }
}
