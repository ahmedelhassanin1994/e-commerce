import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { UserRepositoryPort } from '../application/ports/user.repository.js';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { RegisterUserDto } from './dtos/register-user.dto.js';
import { UserResponseDto } from './dtos/user-response.dto.js';
import { RegisterUserCommand } from '../application/use-case/register-user/register-user.command.js';
import { ListUsersQuery } from '../application/queries/list-users.query.js';
import { User } from '../domain/entities/users.entities.js';
import { GetUserQuery } from '../application/queries/get-user.query.js';
import { DeleteUserCommand } from '../application/use-case/delete-user/delete-user.command.js';

@Controller('users')
export class UserController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  async register(@Body() dto: RegisterUserDto): Promise<void> {
    await this.commandBus.execute<RegisterUserCommand, void>(
      new RegisterUserCommand(
        dto.firstName,
        dto.lastName,
        dto.email,
        dto.phone,
      ),
    );
  }

  @Get()
  async getAll(): Promise<UserResponseDto[]> {
    const users = await this.queryBus.execute<ListUsersQuery, User[]>(
      new ListUsersQuery(),
    );
    return users.map(UserResponseDto.fromDomain);
  }

  @Get(':id')
  async getById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<UserResponseDto> {
    const user = await this.queryBus.execute<GetUserQuery, User>(
      new GetUserQuery(id),
    );
    return UserResponseDto.fromDomain(user);
  }

  @Delete(':id')
  async delete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.commandBus.execute(new DeleteUserCommand(id));
  }
}
