import { UniqueId } from '../../../shared/domain/value-objects/unique-entity-id.js';

export class PaymentId extends UniqueId {
  constructor(id?: string) {
    super(id);
  }
}
