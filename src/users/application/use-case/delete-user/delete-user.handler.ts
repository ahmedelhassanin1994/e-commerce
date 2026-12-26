import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { DeleteUserCommand } from './delete-user.command.js';
import {
  USER_REPOSITORY,
  UserRepositoryPort,
} from '../../ports/user.repository.js';
import { Inject } from '@nestjs/common';
import {
  ApplicationException,
  ApplicationExceptionType,
} from '../../../../shared/domain/excptions/application.excptions.js';
import { UserId } from '../../../domain/value-objects/user-id.vo.js';

@CommandHandler(DeleteUserCommand)
export class DeleteUserHandler implements ICommandHandler<DeleteUserCommand> {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepositoryPort,
  ) {}

  async execute(command: DeleteUserCommand): Promise<any> {
    const userId = new UserId(command.userId);
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new ApplicationException(
        `User with id ${userId.getValue()} not found.`,
        ApplicationExceptionType.NOT_FOUND_ERROR,
      );
    }
    await this.userRepository.delete(userId);
    return;
  }
}
