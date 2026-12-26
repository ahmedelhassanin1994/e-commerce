import { Module } from '@nestjs/common';
import { DrizzleUserRepository } from './infrastructure/adapters/drizzle-user.repository.js';
import { USER_REPOSITORY } from './application/ports/user.repository.js';
import { NOTIFICATION_SERVICE } from './application/ports/notification.ports.js';
import { CommandHandlers } from './application/use-case/index.js';
import { UserController } from './presentation/user.controller.js';
import { QueryHandlers } from './application/queries/handlers/index.js';
import { EventsHandelr } from './application/events/index.js';
import { NodemailerEmailAdapter } from './infrastructure/adapters/nodemailer-notification.adapter.js';

@Module({
  controllers: [UserController],
  providers: [
    ...CommandHandlers,
    ...EventsHandelr,
    ...QueryHandlers,
    {
      provide: USER_REPOSITORY,
      useClass: DrizzleUserRepository,
    },
    {
      provide: NOTIFICATION_SERVICE,
      useClass: NodemailerEmailAdapter,
    },
  ],
  exports: [USER_REPOSITORY, NOTIFICATION_SERVICE],
})
export class UsersModule {}
