import { Injectable, Logger } from '@nestjs/common';
import { getTelegramConfig, TelegramConfig } from '../common/config';
import { NotificationEvent } from '../events/notification-event.interface';

@Injectable()
export class TelegramNotificationService {
  private readonly logger = new Logger(TelegramNotificationService.name);
  private readonly config: TelegramConfig = getTelegramConfig();

  async sendNotification(event: NotificationEvent): Promise<void> {
    if (!this.config.botToken || !this.config.chatId) {
      this.logger.warn(
        `Telegram is not configured. Skipping event ${event.eventId}.`,
      );
      return;
    }

    const response = await fetch(this.telegramUrl(), {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: this.config.chatId,
        text: this.renderMessage(event),
        parse_mode: 'HTML',
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(
        `Telegram API returned ${response.status}: ${body.slice(0, 500)}`,
      );
    }
  }

  private telegramUrl(): string {
    return `https://api.telegram.org/bot${this.config.botToken}/sendMessage`;
  }

  private renderMessage(event: NotificationEvent): string {
    const title = event.payload.title || 'Notification';
    const message =
      event.payload.message || JSON.stringify(event.payload, null, 2);

    return [
      `<b>${this.escapeHtml(title)}</b>`,
      '',
      this.escapeHtml(message),
      '',
      `<code>${this.escapeHtml(event.type)}</code>`,
      `<code>${this.escapeHtml(event.eventId)}</code>`,
    ].join('\n');
  }

  private escapeHtml(value: string): string {
    return value
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;');
  }
}
