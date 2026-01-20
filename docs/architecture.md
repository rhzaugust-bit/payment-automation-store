# Arquitetura do Sistema de Automação de Pagamentos

## Visão Geral

O sistema foi projetado para operar 24/7 com alta disponibilidade e tolerância a falhas, consumindo apenas APIs oficiais do PSP Efí (antiga Gerencianet) para criação de cobranças Pix e boletos. A arquitetura adota uma separação clara entre frontend, backend e integrações externas, com camadas explícitas de segurança, observabilidade e persistência de estado.

```
Usuário → Frontend Web → Backend (API & Webhook) → Efí PSP APIs → Redes de Pagamento
                                               ↘ Logs Persistentes
```

## Componentes Principais

### Frontend
- **Tecnologias:** HTML, CSS e JavaScript puro.
- **Funções:**
  - Renderizar opções Pix (QR Code e Copia e Cola) e boleto (linha digitável) recebidas do backend.
  - Iniciar a criação da cobrança com valores e dados do pagador.
  - Polling do status de pagamento via `/api/payments/:id` para redirecionar para páginas de sucesso ou falha.
  - Exibir mensagens claras de estado e instruções de pagamento.

### Backend (Node.js + Express)
- **Camadas:**
  - `controllers/`: validação de entrada e orquestração do fluxo de cobrança.
  - `services/`: integração com a API oficial da Efí (OAuth2, Pix, boletos).
  - `repositories/`: persistência leve de estados de pagamento em disco (JSON append-only) para auditoria.
  - `middlewares/`: segurança do webhook (validação de assinatura, idempotência).
  - `utils/logger`: logs estruturados (JSON) com nível mínimo `info`, armazenados em `logs/payments.log`.
- **Integrações Efí:**
  - **OAuth2**: `POST https://api.efipay.com.br/v1/authorize` (produção) usando `client_id` e `client_secret`.
  - **Pix**: `PUT https://pix.api.efipay.com.br/v2/cob/{txid}` com certificado ICP-Brasil.
  - **QR Code**: `GET https://pix.api.efipay.com.br/v2/loc/{locId}/qrcode`.
  - **Boleto**:
    1. `POST https://api.efipay.com.br/v1/charge` (cria cobrança).
    2. `POST https://api.efipay.com.br/v1/charge/{charge_id}/pay` com `banking_billet`.
- **Webhooks:**
  - Endpoint dedicado `POST /api/webhooks/efipay`.
  - Validação da assinatura via cabeçalho `x-efi-signature` (HMAC SHA256) usando segredo fornecido pelo PSP.
  - Atualização idempotente do status de pagamento (evita reprocessamento).

### Segurança
- Segredos via variáveis de ambiente (`.env`), nunca commitados.
- Certificado ICP-Brasil do PSP armazenado fora do repositório e referenciado por caminho seguro.
- Logs sem dados sensíveis (sem CPF completo, sem tokens).
- Cabeçalhos de segurança HTTP (Helmet) e limite de taxa para webhook e API pública.
- Validações completas de entrada no backend (celebrate/Joi).

### Observabilidade
- Logs estruturados (JSON) por transação: `timestamp`, `event`, `payment_id`, `amount`, `method`, `status`, `psp_reference`, `metadata`.
- Métricas básicas (contadores por status) expostas em `/metrics` (Prometheus) para monitoramento.
- Rastreamento de correlação via `X-Request-Id`.

### Resiliência
- Cache em memória do token OAuth2 com renovação antecipada.
- Retentativas exponenciais com jitter para chamadas críticas ao PSP.
- Timeout configurado por chamada HTTP (máx. 10s) e circuito semi-aberto após falhas repetidas.
- Fallback de fila local (persistência em disco) quando PSP indisponível para reprocessamento manual posterior.

### Fluxo de Pagamento
1. Usuário acessa `/` e submete valor/dados.
2. Backend cria `payment` (estado `pending`) e dispara chamadas:
   - Pix: gera `txid`, cria cobrança, obtém QR + copia e cola.
   - Boleto: cria cobrança e boleto, recebe `barcode` e `link`.
3. Frontend exibe opções Pix/Boleto.
4. Usuário paga.
5. PSP notifica webhook (`paid`, `expired`, `chargeback`).
6. Backend valida assinatura, atualiza estado (`confirmed` ou `failed`), registra log, dispara eventos internos.
7. Frontend detecta mudança de status (polling) e redireciona:
   - `/success.html` para `confirmed`.
   - `/failure.html` para `failed` ou `expired`.

## Requisitos Operacionais
- **Execução:** Node.js 18+, HTTPS obrigatório com TLS 1.2+.
- **Escalabilidade:**
  - Backend stateless (pode ser replicado). Logs enviados para agregador (ELK, CloudWatch).
  - Persistência central em banco transacional (ex.: PostgreSQL) recomendada para produção; aqui usamos arquivo JSON para demonstrar.
- **Auditoria:**
  - Logs imutáveis + trilha de auditoria no repositório de pagamentos.
  - Retenção mínima de 5 anos conforme regulamentação FEBRABAN para boletos.

## Próximos Passos
- Provisionar variáveis de ambiente e certificados.
- Configurar fila assíncrona (ex.: RabbitMQ) para retentativas de notificações críticas.
- Instrumentar dashboard com latências, taxas de sucesso, volume por método.
