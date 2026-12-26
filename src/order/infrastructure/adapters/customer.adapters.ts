import { Inject, Injectable } from '@nestjs/common';
import { CustomerPort } from '../../application/ports/customer.port.js';
import {
  USER_REPOSITORY,
  UserRepositoryPort,
} from '../../../users/application/ports/user.repository.js';
import { UserId } from '../../../users/domain/value-objects/user-id.vo.js';

@Injectable()
export class CustomerAdapter implements CustomerPort {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepositoryPort,
  ) {}

  async exists(customerId: string): Promise<boolean> {
    const user = await this.userRepository.findById(new UserId(customerId));
    return user != null;
  }
}
