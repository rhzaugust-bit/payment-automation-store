# Estrutura de Logs

Todos os eventos relevantes são registrados pelo backend em `logs/payments.log` usando formato JSON Lines (um objeto JSON por linha). Cada linha contém chaves consistentes que permitem indexação e auditoria.

## Campos padrão

- `time`: timestamp ISO gerado pelo Pino (ex.: `2026-01-19T18:25:43.511Z`).
- `level`: nível do log (`info`, `warn`, `error`).
- `msg`: mensagem humana resumida.
- `event`: identificador canônico do evento para agregações.
- `paymentId`: ID interno da transação, quando aplicável.
- `amount`: valor em BRL (apenas em eventos de criação).
- `status`: status atual da transação (quando alterado).
- `updates`: conjunto de campos alterados (em atualizações).
- `metadata`: informações adicionais contextualizadas, como referência do PSP.
- `error`: payload detalhado em caso de falha, incluindo resposta do PSP.

## Exemplos

### Criação
```json
{"time":"2026-01-19T18:10:04.120Z","level":"info","msg":"Pagamento criado no repositório","event":"payment_created","paymentId":"6f5a...","amount":"150.00","currency":"BRL"}
```

### Cobranças prontas
```json
{"time":"2026-01-19T18:10:05.143Z","level":"info","msg":"Cobranças Pix e boleto prontas","event":"payment_ready","paymentId":"6f5a...","pixTxid":"TX123...","boletoChargeId":12345}
```

### Webhook confirmado
```json
{"time":"2026-01-19T18:11:10.904Z","level":"info","msg":"Status de pagamento atualizado","event":"payment_status_changed","paymentId":"6f5a...","status":"confirmed","metadata":{"source":"pix_webhook","endToEndId":"E123...","receivedAmount":"150.00"}}
```

## Boas práticas

- Os logs nunca armazenam dados sensíveis completos (CPF integral, tokens, certificados).
- A leitura pode ser feita via API (`GET /api/logs/recent?limit=50`) ou ingestão direta do arquivo.
- Recomenda-se transmitir o arquivo para um agregador central (ELK, Loki, CloudWatch) em ambientes de produção.
