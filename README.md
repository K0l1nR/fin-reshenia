# Fin Reshenia

Nest.js пример микросервисной архитектуры: HTTP producer публикует события в RabbitMQ, consumer получает события из очереди и отправляет уведомления в Telegram через Bot API.

## Архитектура

- `producer`: HTTP API, публикует JSON-события в RabbitMQ через confirm-channel. Если `eventId` не передан, генерируется UUID.
- `consumer`: RabbitMQ microservice, получает события с ручным `ack`, повторно публикует событие при ошибке обработки и логирует результат.
- `RabbitMQ`: durable exchange/queue, routing key `notification.created`.
- `Telegram`: отправляет сообщение через `sendMessage`. Если токен или chat id не заданы, событие логируется и пропускается.

## Переменные окружения

- `PORT`: порт HTTP producer, по умолчанию `3000`.
- `RABBITMQ_URL`: строка подключения, по умолчанию `amqp://guest:guest@localhost:5672`.
- `RABBITMQ_EXCHANGE`: exchange, по умолчанию `notifications.exchange`.
- `RABBITMQ_QUEUE`: очередь, по умолчанию `notifications.queue`.
- `RABBITMQ_ROUTING_KEY`: routing key, по умолчанию `notification.created`.
- `RABBITMQ_PUBLISH_RETRIES`: число попыток publish, по умолчанию `3`.
- `RABBITMQ_CONSUMER_MAX_RETRIES`: число повторных обработок, по умолчанию `3`.
- `TELEGRAM_BOT_TOKEN`: токен Telegram bot.
- `TELEGRAM_CHAT_ID`: chat id получателя.

## Запуск

```bash
yarn install
yarn start:producer:dev
yarn start:consumer:dev
```

Локальный запуск всей инфраструктуры:

```bash
docker compose up --build
```

Swagger доступен по адресу `http://localhost:3000/docs`.

## Публикация события

```bash
curl -X POST http://localhost:3000/events \
  -H 'content-type: application/json' \
  -d '{
    "type": "payment.approved",
    "payload": {
      "title": "Payment approved",
      "message": "Invoice #42 was paid successfully"
    }
  }'
```

## Проверки

```bash
yarn test
yarn test:e2e
yarn build
```
