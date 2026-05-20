import { Test, TestingModule } from '@nestjs/testing';
import { TelegramNotificationService } from '../notifications/telegram-notification.service';
import { EventProcessorService } from './event-processor.service';
import { IdempotencyService } from './idempotency.service';

describe('EventProcessorService', () => {
  let service: EventProcessorService;
  const telegram = {
    sendNotification: jest.fn(),
  };

  beforeEach(async () => {
    telegram.sendNotification.mockResolvedValue(undefined);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventProcessorService,
        IdempotencyService,
        {
          provide: TelegramNotificationService,
          useValue: telegram,
        },
      ],
    }).compile();

    service = module.get<EventProcessorService>(EventProcessorService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('skips duplicate events after successful processing', async () => {
    const event = {
      eventId: 'event-1',
      type: 'payment.approved',
      payload: {
        message: 'Payment approved',
      },
      createdAt: new Date().toISOString(),
    };

    await expect(service.process(event)).resolves.toBe('processed');
    await expect(service.process(event)).resolves.toBe('duplicate');
    expect(telegram.sendNotification).toHaveBeenCalledTimes(1);
  });
});
