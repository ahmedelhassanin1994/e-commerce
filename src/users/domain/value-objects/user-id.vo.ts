import { UniqueId } from '../../../shared/domain/value-objects/unique-entity-id.js';

export class UserId extends UniqueId {
  constructor(id?: string) {
    super(id);
  }
}
