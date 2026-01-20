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

async function bootstrap() {
  const { paymentId, status } = getQueryParams();
  if (!paymentId) return;

  const paymentIdEl = document.getElementById('payment-id');
  const paymentStatusEl = document.getElementById('payment-status');
  const paymentAmountEl = document.getElementById('payment-amount');

  paymentIdEl.textContent = paymentId;
  paymentStatusEl.textContent = status || 'indisponível';

  try {
    const payment = await fetchPayment(paymentId);
    paymentAmountEl.textContent = formatCurrency(payment.amount);
  } catch (error) {
    paymentAmountEl.textContent = 'Erro ao consultar valor';
  }
}

bootstrap();
