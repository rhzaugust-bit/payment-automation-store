import 'dotenv/config';

const requiredVars = [
  'EFI_BASE_URL',
  'EFI_PIX_BASE_URL',
  'EFI_CLIENT_ID',
  'EFI_CLIENT_SECRET',
  'EFI_PIX_CERT_PATH',
  'EFI_PIX_KEY_PATH',
  'EFI_PIX_KEY',
  'EFI_WEBHOOK_SECRET',
  'PAYMENTS_DATA_PATH',
  'FRONTEND_BASE_URL',
  'WEBHOOK_PUBLIC_URL'
];

const missing = requiredVars.filter((name) => !process.env[name]);

if (missing.length > 0) {
  throw new Error(`Variáveis de ambiente ausentes: ${missing.join(', ')}`);
}

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 4000),
  efi: {
    baseUrl: process.env.EFI_BASE_URL,
    pixBaseUrl: process.env.EFI_PIX_BASE_URL,
    clientId: process.env.EFI_CLIENT_ID,
    clientSecret: process.env.EFI_CLIENT_SECRET,
    pixCertPath: process.env.EFI_PIX_CERT_PATH,
    pixKeyPath: process.env.EFI_PIX_KEY_PATH,
    pixKey: process.env.EFI_PIX_KEY,
    webhookSecret: process.env.EFI_WEBHOOK_SECRET
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info'
  },
  paymentsDataPath: process.env.PAYMENTS_DATA_PATH,
  frontendBaseUrl: process.env.FRONTEND_BASE_URL,
  webhookPublicUrl: process.env.WEBHOOK_PUBLIC_URL
};
