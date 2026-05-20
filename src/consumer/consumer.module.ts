import { Module } from '@nestjs/common';
import { NotificationsModule } from '../notifications/notifications.module';
import { RabbitMQModule } from '../rabbitmq/rabbitmq.module';
import { ConsumerController } from './consumer.controller';
import { EventProcessorService } from './event-processor.service';
import { IdempotencyService } from './idempotency.service';

@Module({
  imports: [NotificationsModule, RabbitMQModule],
  controllers: [ConsumerController],
  providers: [EventProcessorService, IdempotencyService],
})
export class ConsumerModule {}
