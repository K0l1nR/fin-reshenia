import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { NotificationEvent } from '../events/notification-event.interface';
import { PublishEventDto } from './dto/publish-event.dto';
import { ProducerService } from './producer.service';

@ApiTags('events')
@Controller()
export class ProducerController {
  constructor(private readonly producerService: ProducerService) {}

  @Get('health')
  @ApiOperation({ summary: 'Producer health check' })
  health(): { status: string; service: string } {
    return {
      status: 'ok',
      service: 'producer',
    };
  }

  @Post('events')
  @HttpCode(202)
  @ApiOperation({ summary: 'Publish a notification event to RabbitMQ' })
  @ApiResponse({
    status: 202,
    description: 'Event was serialized as JSON and confirmed by RabbitMQ.',
  })
  publishEvent(@Body() dto: PublishEventDto): Promise<NotificationEvent> {
    return this.producerService.publishNotificationEvent(dto);
  }
}
