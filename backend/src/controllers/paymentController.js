import { initiatePayment, findPaymentById } from '../services/paymentService.js';
import { logger } from '../lib/logger.js';

export async function createPaymentController(req, res) {
  const { amount, description, payer, expirationMinutes } = req.body;

  try {
    const payment = await initiatePayment({ amount, description, payer, expirationMinutes });
    res.status(201).json(payment);
  } catch (error) {
    logger.error({ event: 'payment_creation_error', error }, 'Erro ao criar pagamento');
    res.status(502).json({ error: 'PAYMENT_CREATION_FAILED', details: error.response?.data || error.message });
  }
}

export function getPaymentController(req, res) {
  const payment = findPaymentById(req.params.id);
  if (!payment) {
    return res.status(404).json({ error: 'PAYMENT_NOT_FOUND' });
  }

  return res.json(payment);
}
