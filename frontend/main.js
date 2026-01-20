import { API_BASE_URL } from './config.js';

const form = document.getElementById('payment-form');
const submitBtn = document.getElementById('submit-btn');
const paymentDetails = document.getElementById('payment-details');
const paymentStatusEl = document.getElementById('payment-status');
const statusBadge = document.getElementById('status-badge');
const qrImage = document.getElementById('pix-qr');
const pixCode = document.getElementById('pix-code');
const boletoBarcode = document.getElementById('boleto-barcode');
const boletoLink = document.getElementById('boleto-link');
const boletoDue = document.getElementById('boleto-due');
const logsSection = document.getElementById('logs');
const logOutput = document.getElementById('log-output');
const toggleLogsBtn = document.getElementById('toggle-logs');
const copyPixBtn = document.getElementById('copy-pix');
const copyBoletoBtn = document.getElementById('copy-boleto');

let currentPaymentId = null;
let pollingInterval = null;

function formatCurrency(value) {
  return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function setStatus(status) {
  statusBadge.textContent = status;
  statusBadge.dataset.status = status;
  let description = 'Aguardando pagamento';

  switch (status) {
    case 'awaiting_payment':
      description = 'Aguardando pagamento';
      break;
    case 'confirmed':
      description = 'Pagamento confirmado';
      break;
    case 'failed':
      description = 'Pagamento não aprovado';
      break;
    case 'expired':
      description = 'Cobrança expirada';
      break;
    case 'chargeback':
      description = 'Pagamento em chargeback';
      break;
    default:
      description = 'Status desconhecido';
  }

  paymentStatusEl.textContent = description;
}

function renderPayment(payment) {
  currentPaymentId = payment.id;
  paymentDetails.classList.remove('hidden');
  logsSection.classList.remove('hidden');

  setStatus(payment.status);

  const pix = payment.methodDetails?.pix;
  if (pix) {
    qrImage.src = `data:image/png;base64,${pix.qrCodeImage}`;
    qrImage.alt = `QR Code Pix - ${formatCurrency(payment.amount)}`;
    pixCode.value = pix.copiaECola;
  }

  const boleto = payment.methodDetails?.boleto;
  if (boleto) {
    boletoBarcode.value = boleto.barcode;
    boletoLink.href = boleto.pdf || boleto.link;
    boletoLink.textContent = 'Abrir boleto PDF';
    boletoDue.textContent = boleto.dueDate || '—';
  }
}

async function createPayment(payload) {
  const response = await fetch(`${API_BASE_URL}/api/payments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.details || error.error || 'Erro ao criar pagamento');
  }

  return response.json();
}

async function fetchPaymentStatus(id) {
  const response = await fetch(`${API_BASE_URL}/api/payments/${id}`);
  if (!response.ok) {
    throw new Error('Falha ao consultar status');
  }
  return response.json();
}

function startPolling() {
  if (pollingInterval) {
    clearInterval(pollingInterval);
  }

  pollingInterval = setInterval(async () => {
    if (!currentPaymentId) return;

    try {
      const payment = await fetchPaymentStatus(currentPaymentId);
      setStatus(payment.status);

      if (payment.status === 'confirmed') {
        window.location.href = `/success.html?paymentId=${payment.id}`;
      }

      if (['failed', 'expired', 'chargeback'].includes(payment.status)) {
        window.location.href = `/failure.html?paymentId=${payment.id}&status=${payment.status}`;
      }
    } catch (error) {
      console.error('Erro ao atualizar status', error);
    }
  }, 5000);
}

async function loadLogs() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/logs/recent?limit=40`);
    if (!response.ok) throw new Error('Erro ao carregar logs');
    const data = await response.json();
    const lines = data.entries.map((entry) => JSON.stringify(entry, null, 2)).join('\n');
    logOutput.textContent = lines || 'Nenhum evento registrado ainda.';
  } catch (error) {
    logOutput.textContent = `Falha ao carregar logs: ${error.message}`;
  }
}

async function handleSubmit(event) {
  event.preventDefault();

  const formData = new FormData(form);
  const payload = {
    amount: formData.get('amount'),
    description: formData.get('description'),
    payer: {
      name: formData.get('name'),
      email: formData.get('email'),
      document: formData.get('document').replace(/\D/g, '')
    }
  };

  submitBtn.disabled = true;
  submitBtn.textContent = 'Processando...';

  try {
    const payment = await createPayment(payload);
    renderPayment(payment);
    await loadLogs();
    startPolling();
  } catch (error) {
    alert(error.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Criar cobrança';
  }
}

async function copyToClipboard(text, label) {
  try {
    await navigator.clipboard.writeText(text);
    const original = label.textContent;
    label.textContent = 'Copiado!';
    setTimeout(() => {
      label.textContent = original;
    }, 2000);
  } catch (error) {
    alert('Não foi possível copiar. Copie manualmente.');
  }
}

form.addEventListener('submit', handleSubmit);

toggleLogsBtn.addEventListener('click', async () => {
  toggleLogsBtn.disabled = true;
  await loadLogs();
  toggleLogsBtn.disabled = false;
});

copyPixBtn.addEventListener('click', () => copyToClipboard(pixCode.value, copyPixBtn));
copyBoletoBtn.addEventListener('click', () => copyToClipboard(boletoBarcode.value, copyBoletoBtn));

// Preload logs if available
loadLogs();
