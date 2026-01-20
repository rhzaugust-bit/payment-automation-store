import { Router } from 'express';
import { getMetrics } from '../metrics/metrics.js';

export const metricsRouter = Router();

metricsRouter.get('/', async (req, res) => {
  res.setHeader('Content-Type', 'text/plain; version=0.0.4');
  res.send(await getMetrics());
});
