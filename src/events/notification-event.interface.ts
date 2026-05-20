export interface NotificationEventPayload {
  title?: string;
  message?: string;
  [key: string]: unknown;
}

export interface NotificationEvent {
  eventId: string;
  type: string;
  payload: NotificationEventPayload;
  createdAt: string;
}

export interface BrokerEnvelope<TPayload> {
  pattern: string;
  data: TPayload;
}
