import client from 'prom-client';

client.collectDefaultMetrics();

export const paymentStatusGauge = new client.Gauge({
  name: 'payment_status_count',
  help: 'Quantidade de pagamentos por status',
  labelNames: ['status']
});

export const paymentTotal = new client.Counter({
  name: 'payment_total_created',
  help: 'Total de pagamentos criados'
});

export const paymentConfirmedTotal = new client.Counter({
  name: 'payment_total_confirmed',
  help: 'Total de pagamentos confirmados'
});

export const paymentFailedTotal = new client.Counter({
  name: 'payment_total_failed',
  help: 'Total de pagamentos que falharam'
});

export function updateStatusMetrics(payments) {
  paymentStatusGauge.reset();
  const counts = payments.reduce((acc, payment) => {
    acc[payment.status] = (acc[payment.status] || 0) + 1;
    return acc;
  }, {});

  for (const [status, value] of Object.entries(counts)) {
    paymentStatusGauge.set({ status }, value);
  }
}

export function getMetrics() {
  return client.register.metrics();
}
