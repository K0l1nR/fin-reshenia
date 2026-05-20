import { Controller, Logger } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import type { Channel, ConsumeMessage } from 'amqplib';
import { getRabbitMQConfig } from '../common/config';
import { NOTIFICATION_EVENT_PATTERN } from '../events/event.constants';
import type { NotificationEvent } from '../events/notification-event.interface';
import { RabbitMQPublisherService } from '../rabbitmq/rabbitmq-publisher.service';
import { EventProcessorService } from './event-processor.service';

@Controller()
export class ConsumerController {
  private readonly logger = new Logger(ConsumerController.name);
  private readonly config = getRabbitMQConfig();

  constructor(
    private readonly eventProcessor: EventProcessorService,
    private readonly rabbitMQPublisher: RabbitMQPublisherService,
  ) {}

  @EventPattern(NOTIFICATION_EVENT_PATTERN)
  async handleNotificationEvent(
    @Payload() event: NotificationEvent,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    const channel = context.getChannelRef() as Channel;
    const message = context.getMessage() as ConsumeMessage;

    try {
      await this.eventProcessor.process(event);
      channel.ack(message);
    } catch (error) {
      const retryCount = Number(
        message.properties.headers?.['x-retry-count'] || 0,
      );

      this.logger.error(
        `Event ${event.eventId} failed at retry ${retryCount}: ${String(error)}`,
      );

      if (retryCount >= this.config.consumerMaxRetries) {
        this.logger.error(
          `Event ${event.eventId} exceeded retry limit and was acknowledged.`,
        );
        channel.ack(message);
        return;
      }

      try {
        await this.rabbitMQPublisher.publish(
          NOTIFICATION_EVENT_PATTERN,
          event,
          {
            messageId: event.eventId,
            retryCount: retryCount + 1,
          },
        );
        channel.ack(message);
      } catch (publishError) {
        this.logger.error(
          `Retry publish failed for ${event.eventId}: ${String(publishError)}`,
        );
        channel.nack(message, false, true);
      }
    }
  }
}
