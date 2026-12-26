import { Inject, Injectable, Logger } from '@nestjs/common';
import {
  NotificationPort,
  Notification,
} from '../../application/ports/notification.ports.js';
import {
  USER_REPOSITORY,
  UserRepositoryPort,
} from '../../application/ports/user.repository.js';
import { UserId } from '../../domain/value-objects/user-id.vo.js';

@Injectable()
export class ConsoleNotificationAdapter implements NotificationPort {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepositoryPort,
  ) {}

  private readonly logger = new Logger(ConsoleNotificationAdapter.name);

  async sendNotification(notification: Notification): Promise<void> {
    const user = await this.userRepository.findById(
      new UserId(notification.recipientId),
    );
    const recpient = user?.getEmail() ?? notification.recipientId;

    this.logger.log(
      `[${notification.subject}] to ${recpient} ${notification.message} `,
    );
  }
}
