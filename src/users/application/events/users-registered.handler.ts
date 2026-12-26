import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { UserRegisteredEvent } from '../../domain/events/user-registered.event.js';
import { Inject } from '@nestjs/common';
import {
  NOTIFICATION_SERVICE,
  NotificationPort,
} from '../ports/notification.ports.js';

@EventsHandler(UserRegisteredEvent)
export class UsersRegisteredHandler implements IEventHandler<UserRegisteredEvent> {
  constructor(
    @Inject(NOTIFICATION_SERVICE)
    private readonly notificationService: NotificationPort,
  ) {}

  async handle(event: UserRegisteredEvent) {
    await this.notificationService.sendNotification({
      recipientId: event.userId,
      subject: 'Welcome',
      message: `Hello ${event.firstName}, welcome to e-commerce. Your account has been created.`,
    });
  }
}
