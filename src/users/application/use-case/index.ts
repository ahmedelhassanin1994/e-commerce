import { DeleteUserHandler } from './delete-user/delete-user.handler.js';
import { RegisterUserHandler } from './register-user/register-user.handler.js';

export const CommandHandlers = [RegisterUserHandler, DeleteUserHandler];
