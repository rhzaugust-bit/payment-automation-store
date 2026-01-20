import axios from 'axios';
import https from 'node:https';
import { readFileSync } from 'node:fs';
import { config } from '../config/env.js';
import { logger } from '../lib/logger.js';

const pixHttpsAgent = new https.Agent({
  cert: readFileSync(config.efi.pixCertPath),
  key: readFileSync(config.efi.pixKeyPath),
  passphrase: config.efi.pixKey,
  keepAlive: true
});

const oauthClient = axios.create({
  baseURL: config.efi.baseUrl,
  timeout: 10_000
});

const pixClient = axios.create({
  baseURL: config.efi.pixBaseUrl,
  timeout: 10_000,
  httpsAgent: pixHttpsAgent
});

const boletoClient = axios.create({
  baseURL: config.efi.baseUrl,
  timeout: 10_000
});

let cachedToken = null;
let tokenExpiresAt = 0;

async function authenticate() {
  const now = Date.now();
  if (cachedToken && now < tokenExpiresAt - 60_000) {
    return cachedToken;
  }

  logger.info({ event: 'efi_auth_request' }, 'Solicitando token OAuth2 Efí');

  const auth = Buffer.from(`${config.efi.clientId}:${config.efi.clientSecret}`).toString('base64');

  const response = await oauthClient.post('/v1/authorize', null, {
    headers: {
      Authorization: `Basic ${auth}`
    }
  });

  const { access_token: accessToken, expires_in: expiresIn } = response.data;

  cachedToken = accessToken;
  tokenExpiresAt = now + (expiresIn * 1000);

  logger.info({ event: 'efi_auth_success', expiresIn }, 'Token OAuth2 Efí obtido');

  return cachedToken;
}

function withAuth(client) {
  return async (configRequest) => {
    const token = await authenticate();
    return client({
      ...configRequest,
      headers: {
        ...(configRequest.headers || {}),
        Authorization: `Bearer ${token}`
      }
    });
  };
}

const pixRequest = withAuth(pixClient);
const boletoRequest = withAuth(boletoClient);

export async function createPixCharge({ txid, amount, payer, description, expirationSeconds }) {
  const payload = {
    calendario: {
      expiracao: expirationSeconds
    },
    valor: {
      original: amount
    },
    chave: config.efi.pixKey,
    solicitacaoPagador: description,
    devedor: payer
  };

  logger.info({ event: 'efi_pix_create_request', txid, amount }, 'Criando cobrança Pix');

  const response = await pixRequest({
    method: 'put',
    url: `/v2/cob/${txid}`,
    data: payload
  });

  logger.info({ event: 'efi_pix_create_success', txid }, 'Cobrança Pix criada');

  return response.data;
}

export async function getPixQRCode(locId) {
  logger.info({ event: 'efi_pix_qrcode_request', locId }, 'Obtendo QR Code Pix');

  const response = await pixRequest({
    method: 'get',
    url: `/v2/loc/${locId}/qrcode`
  });

  return response.data;
}

export async function createBoletoCharge({ amount, description, payer, dueDate }) {
  const payload = {
    items: [
      {
        name: description,
        value: Math.round(parseFloat(amount) * 100),
        amount: 1
      }
    ],
    metadata: {
      custom_id: payer.document
    }
  };

  logger.info({ event: 'efi_boleto_charge_request', amount }, 'Criando cobrança boleto');

  const response = await boletoRequest({
    method: 'post',
    url: '/v1/charge',
    data: payload
  });

  return response.data;
}

export async function generateBoleto({ chargeId, amount, payer, dueDate }) {
  const payload = {
    payment: {
      banking_billet: {
        expire_at: dueDate,
        message: "",
        customer: {
          name: payer.name,
          email: payer.email,
          cpf: payer.document,
          notify: true
        }
      }
    }
  };

  logger.info({ event: 'efi_boleto_generate_request', chargeId }, 'Gerando boleto');

  const response = await boletoRequest({
    method: 'post',
    url: `/v1/charge/${chargeId}/pay`,
    data: payload
  });

  logger.info({ event: 'efi_boleto_generate_success', chargeId }, 'Boleto gerado');

  return response.data.data.banking_billet;
}
