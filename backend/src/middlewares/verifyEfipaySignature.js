import crypto from 'node:crypto';
import { config } from '../config/env.js';
import { logger } from '../lib/logger.js';

export function verifyEfipaySignature(req, res, next) {
  const signature = req.get('x-efi-signature');

  if (!signature) {
    logger.warn({ event: 'webhook_missing_signature' }, 'Assinatura do webhook ausente');
    return res.status(400).json({ error: 'MISSING_SIGNATURE' });
  }

  const payload = req.rawBody ?? Buffer.from(JSON.stringify(req.body));

  const hmac = crypto.createHmac('sha256', config.efi.webhookSecret);
  hmac.update(payload);
  const expected = hmac.digest('hex');

  let signatureBuffer;
  try {
    signatureBuffer = Buffer.from(signature, 'hex');
  } catch (error) {
    logger.warn({ event: 'webhook_signature_parse_error', signature }, 'Formato de assinatura inválido');
    return res.status(400).json({ error: 'INVALID_SIGNATURE_FORMAT' });
  }

  const expectedBuffer = Buffer.from(expected, 'hex');

  const isValid =
    signatureBuffer.length === expectedBuffer.length &&
    crypto.timingSafeEqual(signatureBuffer, expectedBuffer);

  if (!isValid) {
    logger.warn({ event: 'webhook_invalid_signature' }, 'Assinatura do webhook inválida');
    return res.status(401).json({ error: 'INVALID_SIGNATURE' });
  }

  return next();
}
