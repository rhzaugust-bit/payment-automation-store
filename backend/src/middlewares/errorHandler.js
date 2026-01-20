import { isCelebrateError } from 'celebrate';
import { logger } from '../lib/logger.js';

export function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  if (isCelebrateError(err)) {
    const details = {};
    for (const [segment, error] of err.details.entries()) {
      details[segment] = error.message;
    }

    logger.warn({ event: 'validation_error', details }, 'Erro de validação');

    return res.status(400).json({
      error: 'INVALID_INPUT',
      details
    });
  }

  logger.error({ event: 'unhandled_error', err }, 'Erro não tratado');

  return res.status(500).json({
    error: 'INTERNAL_SERVER_ERROR'
  });
}
