import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import { RegisterUserCommand } from './register-user.command.js';
import { User } from '../../../domain/entities/users.entities.js';
import {
  USER_REPOSITORY,
  UserRepositoryPort,
} from '../../ports/user.repository.js';
import { Inject } from '@nestjs/common';
import { Email } from '../../../domain/value-objects/email.vo.js';
import {
  ApplicationException,
  ApplicationExceptionType,
} from '../../../../shared/domain/excptions/application.excptions.js';

@CommandHandler(RegisterUserCommand)
export class RegisterUserHandler implements ICommandHandler<
  RegisterUserCommand,
  void
> {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepositoryPort,
    private readonly eventPublisher: EventPublisher,
  ) {}

  async execute(command: RegisterUserCommand): Promise<void> {
    const email = Email.create(command.email);
    const existing = await this.userRepository.findByEmail(email);
    if (existing) {
      throw new ApplicationException(
        'User with this email already exists',
        ApplicationExceptionType.CONFLICT_ERROR,
      );
    }
    const user = this.eventPublisher.mergeObjectContext(
      User.register(email, command.firstName, command.lastName, command.phone),
    );
    await this.userRepository.save(user);
    user.commit();
  }
}
