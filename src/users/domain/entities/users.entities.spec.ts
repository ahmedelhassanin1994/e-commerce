import { describe, expect, it } from 'vitest';
import { UserRegisteredEvent } from '../events/user-registered.event.js';
import { User } from './users.entities.js';
import { Email } from '../value-objects/email.vo.js';

describe('User', () => {
  it('registers an active user and records a registration event', () => {
    const user = User.register(
      Email.create('user@example.com'),
      'Ada',
      'Lovelace',
      '555-0100',
    );

    expect(user.getFullName()).toBe('Ada Lovelace');
    expect(user.getEmail().getValue()).toBe('user@example.com');
    expect(user.getIsActive()).toBe(true);
    expect(user.getPhone()).toBe('555-0100');
    expect(user.getCreatedAt()).toBe(user.getUpdatedAt());

    const [event] = user.getUncommittedEvents();
    expect(event).toBeInstanceOf(UserRegisteredEvent);
    expect(event).toMatchObject({
      userId: user.getId().getValue(),
      email: 'user@example.com',
      firstName: 'Ada',
    });
  });
});
