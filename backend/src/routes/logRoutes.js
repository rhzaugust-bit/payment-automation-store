import { Router } from 'express';
import { promises as fs } from 'node:fs';
import { resolve } from 'node:path';
import { logger } from '../lib/logger.js';

export const logRouter = Router();

const LOG_FILE = resolve('logs', 'payments.log');

logRouter.get('/recent', async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 50, 500);

  try {
    const content = await fs.readFile(LOG_FILE, 'utf8');
    if (!content.trim()) {
      return res.json({ entries: [] });
    }

    const lines = content.trim().split('\n');
    const recent = lines.slice(-limit).map((line) => {
      try {
        return JSON.parse(line);
      } catch (error) {
        return { raw: line };
      }
    });

    res.json({ entries: recent });
  } catch (error) {
    logger.error({ event: 'log_fetch_error', error }, 'Falha ao ler logs');
    res.status(500).json({ error: 'LOG_READ_ERROR' });
  }
});
