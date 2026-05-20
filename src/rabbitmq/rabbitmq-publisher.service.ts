import { Injectable, Logger, OnApplicationShutdown } from '@nestjs/common';
import { ChannelModel, ConfirmChannel, connect } from 'amqplib';
import { getRabbitMQConfig, RabbitMQConfig } from '../common/config';
import { BrokerEnvelope } from '../events/notification-event.interface';

@Injectable()
export class RabbitMQPublisherService implements OnApplicationShutdown {
  private readonly logger = new Logger(RabbitMQPublisherService.name);
  private readonly config: RabbitMQConfig = getRabbitMQConfig();
  private connection?: ChannelModel;
  private channel?: ConfirmChannel;

  async publish<TPayload>(
    pattern: string,
    payload: TPayload,
    options: { messageId: string; retryCount?: number },
  ): Promise<void> {
    const envelope: BrokerEnvelope<TPayload> = {
      pattern,
      data: payload,
    };

    await this.withRetry(async () => {
      const channel = await this.getChannel();
      const headers = options.retryCount
        ? { 'x-retry-count': options.retryCount }
        : undefined;

      channel.publish(
        this.config.exchange,
        this.config.routingKey,
        Buffer.from(JSON.stringify(envelope)),
        {
          contentType: 'application/json',
          deliveryMode: 2,
          messageId: options.messageId,
          timestamp: Date.now(),
          headers,
        },
      );

      await channel.waitForConfirms();
    });
  }

  async onApplicationShutdown(): Promise<void> {
    await this.channel?.close().catch((error: unknown) => {
      this.logger.warn(`RabbitMQ channel close failed: ${String(error)}`);
    });
    await this.connection?.close().catch((error: unknown) => {
      this.logger.warn(`RabbitMQ connection close failed: ${String(error)}`);
    });
  }

  private async getChannel(): Promise<ConfirmChannel> {
    if (this.channel) {
      return this.channel;
    }

    this.connection = await connect(this.config.url);
    this.connection.on('error', (error: Error) => {
      this.logger.error(`RabbitMQ connection error: ${error.message}`);
      this.channel = undefined;
      this.connection = undefined;
    });

    this.channel = await this.connection.createConfirmChannel();
    await this.assertTopology(this.channel);

    return this.channel;
  }

  private async assertTopology(channel: ConfirmChannel): Promise<void> {
    await channel.assertExchange(this.config.exchange, 'topic', {
      durable: true,
    });
    await channel.assertQueue(this.config.queue, {
      durable: true,
    });
    await channel.bindQueue(
      this.config.queue,
      this.config.exchange,
      this.config.routingKey,
    );
  }

  private async withRetry(operation: () => Promise<void>): Promise<void> {
    let lastError: unknown;

    for (let attempt = 1; attempt <= this.config.publishRetries; attempt += 1) {
      try {
        await operation();
        return;
      } catch (error) {
        lastError = error;
        this.channel = undefined;
        this.connection = undefined;

        this.logger.warn(
          `RabbitMQ publish attempt ${attempt} failed: ${String(error)}`,
        );

        if (attempt < this.config.publishRetries) {
          await this.delay(this.config.retryDelayMs * attempt);
        }
      }
    }

    throw lastError;
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
