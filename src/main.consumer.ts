import { NestFactory } from '@nestjs/core';
import { getRabbitMQMicroserviceOptions } from './common/config';
import { ConsumerModule } from './consumer/consumer.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice(
    ConsumerModule,
    getRabbitMQMicroserviceOptions(),
  );

  await app.listen();
}
bootstrap();
