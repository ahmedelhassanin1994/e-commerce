import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  ApplicationException,
  ApplicationExceptionType,
} from '../../../../shared/domain/excptions/application.excptions.js';
import {
  USER_REPOSITORY,
  UserRepositoryPort,
} from '../../ports/user.repository.js';
import { GetUserQuery } from '../get-user.query.js';
import { Inject } from '@nestjs/common';
import { User } from '../../../domain/entities/users.entities.js';
import { UserId } from '../../../domain/value-objects/user-id.vo.js';

@QueryHandler(GetUserQuery)
export class GetUserHandler implements IQueryHandler<GetUserQuery, User> {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepositoryPort,
  ) {}

  async execute(query: GetUserQuery): Promise<User> {
    const userId = new UserId(query.userId);
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new ApplicationException(
        `User with id ${userId.getValue()} not found.`,
        ApplicationExceptionType.NOT_FOUND_ERROR,
      );
    }
    return user;
  }
}
