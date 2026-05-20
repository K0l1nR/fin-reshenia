import { Test, TestingModule } from '@nestjs/testing';
import { RabbitMQPublisherService } from '../rabbitmq/rabbitmq-publisher.service';
import { ProducerService } from './producer.service';

describe('ProducerService', () => {
  let service: ProducerService;
  const publisher = {
    publish: jest.fn(),
  };

  beforeEach(async () => {
    publisher.publish.mockResolvedValue(undefined);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProducerService,
        {
          provide: RabbitMQPublisherService,
          useValue: publisher,
        },
      ],
    }).compile();

    service = module.get<ProducerService>(ProducerService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('publishes event with generated idempotency key', async () => {
    const event = await service.publishNotificationEvent({
      type: 'payment.approved',
      payload: {
        message: 'Payment approved',
      },
    });

    expect(event.eventId).toBeDefined();
    expect(publisher.publish).toHaveBeenCalledWith(
      'notification.created',
      event,
      {
        messageId: event.eventId,
      },
    );
  });

  it('preserves client-provided idempotency key', async () => {
    const event = await service.publishNotificationEvent({
      eventId: 'event-1',
      type: 'payment.approved',
      payload: {
        message: 'Payment approved',
      },
    });

    expect(event.eventId).toBe('event-1');
  });
});
