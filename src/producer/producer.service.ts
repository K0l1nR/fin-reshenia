import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { NOTIFICATION_EVENT_PATTERN } from '../events/event.constants';
import { NotificationEvent } from '../events/notification-event.interface';
import { RabbitMQPublisherService } from '../rabbitmq/rabbitmq-publisher.service';
import { PublishEventDto } from './dto/publish-event.dto';

@Injectable()
export class ProducerService {
  private readonly logger = new Logger(ProducerService.name);

  constructor(private readonly publisher: RabbitMQPublisherService) {}

  async publishNotificationEvent(
    dto: PublishEventDto,
  ): Promise<NotificationEvent> {
    this.assertValid(dto);

    const event: NotificationEvent = {
      eventId: dto.eventId ?? randomUUID(),
      type: dto.type,
      payload: dto.payload,
      createdAt: new Date().toISOString(),
    };

    await this.publisher.publish(NOTIFICATION_EVENT_PATTERN, event, {
      messageId: event.eventId,
    });

    this.logger.log(`Published event ${event.eventId} (${event.type})`);

    return event;
  }

  private assertValid(dto: PublishEventDto): void {
    if (!dto.type?.trim()) {
      throw new BadRequestException('type must be a non-empty string');
    }

    if (!dto.payload) {
      throw new BadRequestException('payload must be a JSON object');
    }
  }
}
