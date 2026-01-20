export const PRICES = {
  pythonIndustrial: 97,
  nextJsAdvanced: 147,
  automationN8n: 87,
  windsurfMaster: 197,
  ollamaLocal: 67,
  pixQrSystems: 127,
  webScraping: 97,
  devopsDocker: 117,
  reactNative: 137,
  supabaseLocal: 87,
  tailwindPro: 77,
  typeScript: 67
} as const;

export const PIX_VALUES = [47, 67, 77, 87, 97, 117, 127, 137, 147, 197] as const;

export const PAYMENT_TIMEOUT_MS = 5 * 60 * 1000;

export const PAYMENT_TOTAL_SECONDS = 300;
export const PIX_WEBHOOK_SECRET = process.env.PIX_WEBHOOK_SECRET || 'dev-webhook-secret';
export const NEXT_PUBLIC_PIX_WEBHOOK_SECRET = process.env.NEXT_PUBLIC_PIX_WEBHOOK_SECRET || 'dev-webhook-secret';
