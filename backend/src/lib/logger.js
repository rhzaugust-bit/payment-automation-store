import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import pino from 'pino';
import { config } from '../config/env.js';

const logFilePath = resolve('logs', 'payments.log');
mkdirSync(dirname(logFilePath), { recursive: true });

export const logger = pino({
  level: config.logging.level,
  formatters: {
    level(label) {
      return { level: label };
    }
  },
  timestamp: pino.stdTimeFunctions.isoTime
}, pino.destination({ dest: logFilePath, mkdir: true }));
