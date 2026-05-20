import { Injectable } from '@nestjs/common';

@Injectable()
export class IdempotencyService {
  private readonly processedEventIds = new Set<string>();

  hasProcessed(eventId: string): boolean {
    return this.processedEventIds.has(eventId);
  }

  markProcessed(eventId: string): void {
    this.processedEventIds.add(eventId);
  }
}
