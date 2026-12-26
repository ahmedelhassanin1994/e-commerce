import { pgTable } from 'drizzle-orm/pg-core/table';
import { timestamp, uuid } from 'drizzle-orm/pg-core';
import { users } from './users.schema.js';

export const customers = pgTable('customers', {
  id: uuid('id').primaryKey().defaultRandom(),

  userId: uuid('user_id')
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});
