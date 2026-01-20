import { Router } from 'express';
import { verifyEfipaySignature } from '../middlewares/verifyEfipaySignature.js';
import { processEfipayWebhook } from '../services/webhookService.js';

export const webhookRouter = Router();

webhookRouter.post(
  '/efipay',
  verifyEfipaySignature,
  async (req, res) => {
    await processEfipayWebhook(req.body);
    res.status(202).json({ received: true });
  }
);
