import { API_BASE_URL } from './config.js';

function getQueryParams() {
  const params = new URLSearchParams(window.location.search);
  return Object.fromEntries(params.entries());
}

async function fetchPayment(id) {
  const response = await fetch(`${API_BASE_URL}/api/payments/${id}`);
  if (!response.ok) {
    throw new Error('Falha ao recuperar dados do pagamento.');
  }
  return response.json();
}

function formatCurrency(value) {
  return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function detectMethod(payment) {
  if (payment.statusMetadata?.source === 'pix_webhook') {
    return 'Pix';
  }
  if (payment.statusMetadata?.source === 'boleto_webhook') {
    return 'Boleto bancário';
  }

  if (payment.methodDetails?.pix) {
    return 'Pix';
  }

  if (payment.methodDetails?.boleto) {
    return 'Boleto bancário';
  }

  return 'Indefinido';
}

async function bootstrap() {
  const { paymentId } = getQueryParams();
  if (!paymentId) return;

  const paymentIdEl = document.getElementById('payment-id');
  const paymentAmountEl = document.getElementById('payment-amount');
  const paymentMethodEl = document.getElementById('payment-method');

  try {
    const payment = await fetchPayment(paymentId);
    paymentIdEl.textContent = payment.id;
    paymentAmountEl.textContent = formatCurrency(payment.amount);
    paymentMethodEl.textContent = detectMethod(payment);
  } catch (error) {
    paymentMethodEl.textContent = 'Erro ao consultar dados';
  }
}

bootstrap();
