import { RmqOptions, Transport } from '@nestjs/microservices';
import {
  DEFAULT_RABBITMQ_EXCHANGE,
  DEFAULT_RABBITMQ_QUEUE,
  NOTIFICATION_EVENT_PATTERN,
} from '../events/event.constants';

const envNumber = (name: string, fallback: number): number =>
  Number(process.env[name] || fallback);

export interface RabbitMQConfig {
  url: string;
  exchange: string;
  queue: string;
  routingKey: string;
  publishRetries: number;
  retryDelayMs: number;
  consumerMaxRetries: number;
  prefetchCount: number;
}

export const getRabbitMQConfig = (): RabbitMQConfig => ({
  url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672',
  exchange: process.env.RABBITMQ_EXCHANGE ?? DEFAULT_RABBITMQ_EXCHANGE,
  queue: process.env.RABBITMQ_QUEUE ?? DEFAULT_RABBITMQ_QUEUE,
  routingKey: process.env.RABBITMQ_ROUTING_KEY ?? NOTIFICATION_EVENT_PATTERN,
  publishRetries: envNumber('RABBITMQ_PUBLISH_RETRIES', 3),
  retryDelayMs: envNumber('RABBITMQ_RETRY_DELAY_MS', 500),
  consumerMaxRetries: envNumber('RABBITMQ_CONSUMER_MAX_RETRIES', 3),
  prefetchCount: envNumber('RABBITMQ_PREFETCH_COUNT', 10),
});

export const getRabbitMQMicroserviceOptions = (): RmqOptions => {
  const config = getRabbitMQConfig();

  return {
    transport: Transport.RMQ,
    options: {
      urls: [config.url],
      queue: config.queue,
      noAck: false,
      prefetchCount: config.prefetchCount,
      queueOptions: {
        durable: true,
      },
    },
  };
};

export interface TelegramConfig {
  botToken?: string;
  chatId?: string;
}

export const getTelegramConfig = (): TelegramConfig => ({
  botToken: process.env.TELEGRAM_BOT_TOKEN,
  chatId: process.env.TELEGRAM_CHAT_ID,
});
