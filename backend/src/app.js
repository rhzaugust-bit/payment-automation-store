import 'express-async-errors';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import pinoHttp from 'pino-http';
import { celebrate, errors as celebrateErrors } from 'celebrate';
import { config } from './config/env.js';
import { logger } from './lib/logger.js';
import { paymentRouter } from './routes/paymentRoutes.js';
import { webhookRouter } from './routes/webhookRoutes.js';
import { metricsRouter } from './routes/metricsRoutes.js';
import { logRouter } from './routes/logRoutes.js';
import { errorHandler } from './middlewares/errorHandler.js';

export async function createApp() {
  const app = express();

  app.disable('x-powered-by');

  app.use(helmet());
  app.use(cors({ origin: config.frontendBaseUrl, credentials: false }));

  app.use(rateLimit({
    windowMs: 60_000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false
  }));

  app.use(pinoHttp({ logger }));

  app.use(express.json({
    limit: '1mb',
    verify: (req, res, buf) => {
      req.rawBody = Buffer.from(buf);
    }
  }));

  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use('/api/payments', paymentRouter);
  app.use('/api/webhooks', webhookRouter);
  app.use('/api/logs', logRouter);
  app.use('/metrics', metricsRouter);

  app.use(celebrateErrors());
  app.use(errorHandler);

  return app;
}
