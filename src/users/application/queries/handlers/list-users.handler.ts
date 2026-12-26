import { Inject, Query } from '@nestjs/common';
import { UserResponseDto } from '../../../presentation/dtos/user-response.dto.js';
import { ListUsersQuery } from '../list-users.query.js';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  USER_REPOSITORY,
  UserRepositoryPort,
} from '../../ports/user.repository.js';
import { User } from '../../../domain/entities/users.entities.js';

@QueryHandler(ListUsersQuery)
export class ListUsersHandler implements IQueryHandler<ListUsersQuery, User[]> {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepositoryPort,
  ) {}

  async execute(query: ListUsersQuery): Promise<User[]> {
    return await this.userRepository.findAll();
  }
}
