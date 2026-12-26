import { describe, expect, it, vi } from 'vitest';
import { CqrsModule, EventPublisher } from '@nestjs/cqrs';
import { Test } from '@nestjs/testing';
import { ApplicationException } from '../../shared/domain/excptions/application.excptions.js';
import { User } from '../domain/entities/users.entities.js';
import { Email } from '../domain/value-objects/email.vo.js';
import { UserId } from '../domain/value-objects/user-id.vo.js';
import { UserRegisteredEvent } from '../domain/events/user-registered.event.js';
import type { UserRepositoryPort } from './ports/user.repository.js';
import type { NotificationPort } from './ports/notification.ports.js';
import { UsersRegisteredHandler } from './events/users-registered.handler.js';
import { DeleteUserCommand } from './use-case/delete-user/delete-user.command.js';
import { DeleteUserHandler } from './use-case/delete-user/delete-user.handler.js';
import { RegisterUserCommand } from './use-case/register-user/register-user.command.js';
import { RegisterUserHandler } from './use-case/register-user/register-user.handler.js';
import { GetUserQuery } from './queries/get-user.query.js';
import { GetUserHandler } from './queries/handlers/get-user.handler.js';
import { ListUsersQuery } from './queries/list-users.query.js';
import { ListUsersHandler } from './queries/handlers/list-users.handler.js';

function createUserRepository(): UserRepositoryPort {
  return {
    save: vi.fn(async (_user: User) => {}),
    findById: vi.fn(async (_id: UserId): Promise<User | null> => null),
    findByEmail: vi.fn(async (_email: Email): Promise<User | null> => null),
    findAll: vi.fn(async (): Promise<User[]> => []),
    delete: vi.fn(async (_id: UserId) => {}),
  };
}

function createUser(): User {
  return User.register(
    Email.create('user@example.com'),
    'Ada',
    'Lovelace',
    '555-0100',
  );
}

async function createEventPublisher() {
  const moduleRef = await Test.createTestingModule({
    imports: [CqrsModule],
  }).compile();

  return {
    eventPublisher: moduleRef.get(EventPublisher),
    moduleRef,
  };
}

describe('user application handlers', () => {
  it('registers and saves a user, then commits its event', async () => {
    const repository = createUserRepository();
    const { eventPublisher, moduleRef } = await createEventPublisher();
    const mergeObjectContext = vi.spyOn(eventPublisher, 'mergeObjectContext');
    const commit = vi.spyOn(User.prototype, 'commit');

    try {
      const handler = new RegisterUserHandler(repository, eventPublisher);
      await handler.execute(
        new RegisterUserCommand(
          'Ada',
          'Lovelace',
          'user@example.com',
          '555-0100',
        ),
      );

      expect(repository.findByEmail).toHaveBeenCalledWith(
        Email.create('user@example.com'),
      );
      expect(repository.save).toHaveBeenCalledOnce();
      expect(mergeObjectContext).toHaveBeenCalledOnce();
      expect(commit).toHaveBeenCalledOnce();
    } finally {
      await moduleRef.close();
    }
  });

  it('rejects duplicate user emails without saving', async () => {
    const repository = createUserRepository();
    vi.mocked(repository.findByEmail).mockResolvedValue(createUser());
    const { eventPublisher, moduleRef } = await createEventPublisher();

    try {
      const handler = new RegisterUserHandler(repository, eventPublisher);
      await expect(
        handler.execute(
          new RegisterUserCommand(
            'Ada',
            'Lovelace',
            'user@example.com',
            '555-0100',
          ),
        ),
      ).rejects.toBeInstanceOf(ApplicationException);
      expect(repository.save).not.toHaveBeenCalled();
    } finally {
      await moduleRef.close();
    }
  });

  it('deletes an existing user by its ID', async () => {
    const repository = createUserRepository();
    const user = createUser();
    vi.mocked(repository.findById).mockResolvedValue(user);
    const handler = new DeleteUserHandler(repository);

    await handler.execute(new DeleteUserCommand(user.getId().getValue()));

    expect(repository.delete).toHaveBeenCalledWith(user.getId());
  });

  it('does not delete a user that cannot be found', async () => {
    const repository = createUserRepository();
    const handler = new DeleteUserHandler(repository);

    await expect(
      handler.execute(new DeleteUserCommand('missing-id')),
    ).rejects.toBeInstanceOf(ApplicationException);
    expect(repository.delete).not.toHaveBeenCalled();
  });

  it('returns the requested user', async () => {
    const repository = createUserRepository();
    const user = createUser();
    vi.mocked(repository.findById).mockResolvedValue(user);
    const handler = new GetUserHandler(repository);

    await expect(
      handler.execute(new GetUserQuery(user.getId().getValue())),
    ).resolves.toBe(user);
  });

  it('rejects a user query when the user does not exist', async () => {
    const handler = new GetUserHandler(createUserRepository());

    await expect(
      handler.execute(new GetUserQuery('missing-id')),
    ).rejects.toBeInstanceOf(ApplicationException);
  });

  it('returns all users', async () => {
    const repository = createUserRepository();
    const users = [createUser()];
    vi.mocked(repository.findAll).mockResolvedValue(users);
    const handler = new ListUsersHandler(repository);

    await expect(handler.execute(new ListUsersQuery())).resolves.toBe(users);
    expect(repository.findAll).toHaveBeenCalledOnce();
  });

  it('sends a welcome notification for a user registration event', async () => {
    const notificationService: NotificationPort = {
      sendNotification: vi.fn(async () => {}),
    };
    const handler = new UsersRegisteredHandler(notificationService);
    const event = new UserRegisteredEvent('user-id', 'user@example.com', 'Ada');

    await handler.handle(event);

    expect(notificationService.sendNotification).toHaveBeenCalledWith({
      recipientId: 'user-id',
      subject: 'Welcome',
      message:
        'Hello Ada, welcome to e-commerce. Your account has been created.',
    });
  });
});
