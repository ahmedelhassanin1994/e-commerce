import { User } from '../../domain/entities/users.entities.js';

export class UserResponseDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  isActive: boolean;
  phone: string | null;
  createdAt: string;
  updatedAt: string;

  static fromDomain(user: User): UserResponseDto {
    const dto = new UserResponseDto();

    dto.id = user.getId().getValue();
    dto.email = user.getEmail().getValue();
    dto.firstName = user.getFirstName();
    dto.lastName = user.getLastName();
    dto.fullName = user.getFullName();
    dto.phone = user.getPhone();
    dto.createdAt = user.getCreatedAt().toISOString();
    dto.updatedAt = user.getUpdatedAt().toISOString();

    return dto;
  }
}
