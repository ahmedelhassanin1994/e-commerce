import { AggregateRoot } from '@nestjs/cqrs';
import { UserId } from '../value-objects/user-id.vo.js';
import { Email } from '../value-objects/email.vo.js';
import { UserRegisteredEvent } from '../events/user-registered.event.js';

interface UserProps {
  id: UserId;
  email: Email;
  firstName: string;
  lastName: string;
  isActive: boolean;
  phone: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class User extends AggregateRoot {
  private readonly _id: UserId;
  private _email: Email;
  private _firstName: string;
  private _lastName: string;
  private _isActive: boolean;
  private _phone: string | null;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  private constructor(props: UserProps) {
    super();
    this._id = props.id;
    this._email = props.email;
    this._firstName = props.firstName;
    this._lastName = props.lastName;
    this._isActive = props.isActive;
    this._phone = props.phone;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  static register(
    email: Email,
    firstName: string,
    lastName: string,
    phone: string,
  ): User {
    const id = new UserId();
    const now = new Date();

    const user = new User({
      id,
      email,
      firstName,
      lastName,
      phone,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });

    user.apply(
      new UserRegisteredEvent(id.getValue(), email.getValue(), firstName),
    );

    return user;
  }

  static reconstitute(props: UserProps): User {
    return new User(props);
  }

  getFullName(): string {
    return `${this._firstName} ${this._lastName}`;
  }

  getId(): UserId {
    return this._id;
  }

  getEmail(): Email {
    return this._email;
  }

  getFirstName(): string {
    return this._firstName;
  }

  getLastName(): string {
    return this._lastName;
  }

  getIsActive(): boolean {
    return this._isActive;
  }

  getPhone(): string | null {
    return this._phone;
  }

  getCreatedAt(): Date {
    return this._createdAt;
  }

  getUpdatedAt(): Date {
    return this._updatedAt;
  }
}
