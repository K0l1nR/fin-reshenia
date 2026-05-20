import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { NotificationEventPayload } from '../../events/notification-event.interface';

export class PublishEventDto {
  @ApiPropertyOptional({
    description: 'Client-provided idempotency key. Generated when omitted.',
    example: 'e5a2caa1-5a64-41b1-9ad1-4b3c8e22b32f',
  })
  eventId?: string;

  @ApiProperty({
    description: 'Business event type.',
    example: 'payment.approved',
  })
  type!: string;

  @ApiProperty({
    description: 'Event payload used to render a Telegram notification.',
    example: {
      title: 'Payment approved',
      message: 'Invoice #42 was paid successfully.',
      amount: 1000,
      currency: 'RUB',
    },
  })
  payload!: NotificationEventPayload;
}
