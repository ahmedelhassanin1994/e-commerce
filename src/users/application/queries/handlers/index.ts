import { GetUserQuery } from '../get-user.query.js';
import { GetUserHandler } from './get-user.handler.js';
import { ListUsersHandler } from './list-users.handler.js';

export const QueryHandlers = [ListUsersHandler, GetUserQuery, GetUserHandler];
