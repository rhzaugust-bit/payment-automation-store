import './config/env.js';
import { config } from './config/env.js';
import { logger } from './lib/logger.js';
import { createApp } from './app.js';

async function bootstrap() {
  try {
    const app = await createApp();
    app.listen(config.port, () => {
      logger.info({ event: 'server_started', port: config.port }, 'Servidor iniciado');
    });
  } catch (error) {
    logger.error({ event: 'server_boot_error', error }, 'Falha ao iniciar servidor');
    process.exit(1);
  }
}

bootstrap();
