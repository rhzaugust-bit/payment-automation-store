import { randomBytes, createHash } from 'node:crypto';
import addDays from 'date-fns/addDays';
import formatISO from 'date-fns/formatISO';
import { PaymentStatus } from '../domain/paymentStatus.js';
import { logger } from '../lib/logger.js';
import { createPayment, updatePayment, getPaymentById, listPayments } from '../repositories/paymentRepository.js';
import { createPixCharge, getPixQRCode, createBoletoCharge, generateBoleto } from './efiClient.js';
import { paymentTotal, paymentConfirmedTotal, paymentFailedTotal, updateStatusMetrics } from '../metrics/metrics.js';

function generateTxid() {
  return randomBytes(16).toString('hex').slice(0, 32);
}

function sanitizePayer(payer) {
  const documentDigits = payer.document.replace(/\D/g, '');
  const hash = createHash('sha256').update(documentDigits).digest('hex');
  return {
    name: payer.name,
    email: payer.email,
    documentMask: `${documentDigits.slice(0, 3)}***${documentDigits.slice(-2)}`,
    documentHash: hash
  };
}

export async function initiatePayment({ amount, description, payer, expirationMinutes = 60 }) {
  const currency = 'BRL';
  const sanitizedPayer = sanitizePayer(payer);
  const payment = await createPayment({
    amount,
    currency,
    description,
    payer: sanitizedPayer
  });

  paymentTotal.inc();
  updateStatusMetrics(listPayments());

  const txid = generateTxid();
  const pixExpiration = Math.max(300, expirationMinutes * 60);
  const dueDate = formatISO(addDays(new Date(), 3), { representation: 'date' });

  try {
    const pixCharge = await createPixCharge({
      txid,
      amount: Number(amount).toFixed(2),
      payer: {
        cpf: payer.document,
        nome: payer.name
      },
      description,
      expirationSeconds: pixExpiration
    });

    const qrCode = await getPixQRCode(pixCharge.loc.id);

    const boletoCharge = await createBoletoCharge({
      amount,
      description,
      payer,
      dueDate
    });

    const boleto = await generateBoleto({
      chargeId: boletoCharge.data.charge_id,
      amount,
      payer,
      dueDate
    });

    const updates = {
      status: PaymentStatus.AWAITING_PAYMENT,
      methodDetails: {
        pix: {
          txid,
          expiration: pixCharge.calendario?.expiracao,
          copiaECola: qrCode.qrcode,
          qrCodeImage: qrCode.imagemQrcode
        },
        boleto: {
          barcode: boleto.barcode,
          link: boleto.link,
          dueDate: boleto.due_date,
          pdf: boleto.pdf
        }
      },
      references: {
        pix: {
          locId: pixCharge.loc.id,
          e2eId: pixCharge.txid
        },
        boleto: {
          chargeId: boletoCharge.data.charge_id
        }
      }
    };

    const enriched = await updatePayment(payment.id, updates);

    logger.info({
      event: 'payment_ready',
      paymentId: payment.id,
      pixTxid: txid,
      boletoChargeId: boletoCharge.data.charge_id
    }, 'Cobranças Pix e boleto prontas');

    updateStatusMetrics(listPayments());

    return enriched;
  } catch (error) {
    logger.error({ event: 'payment_initiation_failed', paymentId: payment.id, error }, 'Falha ao iniciar pagamento');
    await updatePayment(payment.id, {
      status: PaymentStatus.FAILED,
      failureReason: error.response?.data || error.message
    });
    paymentFailedTotal.inc();
    updateStatusMetrics(listPayments());
    throw error;
  }
}

export function findPaymentById(id) {
  return getPaymentById(id);
}

export async function updatePaymentStatus(id, status, metadata = {}) {
  const current = getPaymentById(id);
  if (!current) {
    logger.warn({ event: 'payment_not_found', paymentId: id }, 'Pagamento não encontrado ao atualizar status');
    return null;
  }

  if (current.status === status) {
    logger.info({ event: 'payment_status_unchanged', paymentId: id, status }, 'Status já estava atualizado');
    return current;
  }

  const updated = await updatePayment(id, {
    status,
    statusMetadata: metadata
  });

  logger.info({ event: 'payment_status_changed', paymentId: id, status, metadata }, 'Status de pagamento atualizado');

  if (status === PaymentStatus.CONFIRMED) {
    paymentConfirmedTotal.inc();
  }
  if (status === PaymentStatus.FAILED || status === PaymentStatus.EXPIRED) {
    paymentFailedTotal.inc();
  }

  updateStatusMetrics(listPayments());

  return updated;
}
