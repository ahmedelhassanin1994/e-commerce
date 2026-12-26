import { Inject, Injectable } from '@nestjs/common';
import { UserRepositoryPort } from '../../application/ports/user.repository.js';
import {
  DRIZZLE,
  DrizzleDb,
} from '../../../shared/infrastructure/database/postgres/drizzle.providor.js';
import { User } from '../../domain/entities/users.entities.js';
import { UserId } from '../../domain/value-objects/user-id.vo.js';
import { Email } from '../../domain/value-objects/email.vo.js';
import { users } from '../../../shared/infrastructure/database/postgres/schema/users.schema.js';
import { and, eq, gte, lte, SQL } from 'drizzle-orm';

type UserRow = typeof users.$inferSelect;

@Injectable()
export class DrizzleUserRepository implements UserRepositoryPort {
  constructor(@Inject(DRIZZLE) private readonly db: DrizzleDb) {}

  async save(user: User): Promise<void> {
    const data = DrizzleUserRepository.toPersistence(user);
    await this.db
      .insert(users)
      .values(data)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          email: data.email,
          firstName: data.firstName,
          lastName: data.lastName,
          phone: data.phone,
          isActive: data.isActive,
          updatedAt: data.updatedAt,
        },
      });
  }
  async findById(id: UserId): Promise<User | null> {
    const rows = await this.db
      .select()
      .from(users)
      .where(eq(users.id, id.getValue()));
    return rows.length > 0 ? DrizzleUserRepository.toDomain(rows[0]) : null;
  }
  async findByEmail(email: Email): Promise<User | null> {
    const rows = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email.getValue()));
    return rows.length > 0 ? DrizzleUserRepository.toDomain(rows[0]) : null;
  }
  async findAll(): Promise<User[]> {
    const rows = await this.db.select().from(users);
    return rows.map(DrizzleUserRepository.toDomain);
  }
  async delete(id: UserId): Promise<void> {
    await this.db.delete(users).where(eq(users.id, id.getValue()));
  }

  private static toPersistence(user: User): UserRow {
    return {
      id: user.getId().getValue(),
      email: user.getEmail().getValue(),
      firstName: user.getFirstName(),
      lastName: user.getLastName(),
      phone: user.getPhone(),
      isActive: user.getIsActive(),
      password: null,
      createdAt: user.getCreatedAt(),
      updatedAt: user.getUpdatedAt(),
    };
  }

  private static toDomain(row: UserRow): User {
    return User.reconstitute({
      id: new UserId(row.id),
      email: new Email(row.email),
      firstName: row.firstName,
      lastName: row.lastName,
      phone: row.phone,
      isActive: row.isActive,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }
}
