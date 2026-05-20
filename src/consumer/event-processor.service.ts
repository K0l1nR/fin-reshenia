import { Injectable, Logger } from '@nestjs/common';
import { NotificationEvent } from '../events/notification-event.interface';
import { TelegramNotificationService } from '../notifications/telegram-notification.service';
import { IdempotencyService } from './idempotency.service';

@Injectable()
export class EventProcessorService {
  private readonly logger = new Logger(EventProcessorService.name);

  constructor(
    private readonly idempotencyService: IdempotencyService,
    private readonly telegramNotificationService: TelegramNotificationService,
  ) {}

  async process(event: NotificationEvent): Promise<'processed' | 'duplicate'> {
    if (this.idempotencyService.hasProcessed(event.eventId)) {
      this.logger.warn(`Duplicate event skipped: ${event.eventId}`);
      return 'duplicate';
    }

    await this.telegramNotificationService.sendNotification(event);
    this.idempotencyService.markProcessed(event.eventId);
    this.logger.log(`Event processed successfully: ${event.eventId}`);

    return 'processed';
  }
}
