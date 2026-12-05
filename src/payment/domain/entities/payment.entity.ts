import { AggregateRoot } from '@nestjs/cqrs';
import { Money } from '../../../shared/domain/value-objects/money.vo.js';
import { PaymentId } from '../value-objects/payment-id.vo.js';
import { PaymentStatus } from '../value-objects/payment-status.vo.js';
import { DomainException } from '../../../shared/domain/excptions/domain.excption.js';
import { PaymentCompletedEvent } from '../events/payment-completed.event.js';

export interface PaymentProps {
  id: PaymentId;
  orderId: string;
  amount: Money;
  status: PaymentStatus;
  gatewayTransactionId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class Payment extends AggregateRoot {
  private _id: PaymentId;
  private _orderId: string;
  private _amount: Money;
  private _status: PaymentStatus;
  private _gatewayTransactionId: string | null;
  private _createdAt: Date;
  private _updatedAt: Date;

  private constructor(props: PaymentProps) {
    super();
    this._id = props.id;
    this._orderId = props.orderId;
    this._amount = props.amount;
    this._status = props.status;
    this._gatewayTransactionId = props.gatewayTransactionId;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  static initiate(orderId: string, amount: Money): Payment {
    if (amount.getAmount() <= 0) {
      throw new DomainException('Payment amount must be greater than 0');
    }

    const now = new Date();
    return new Payment({
      id: new PaymentId(),
      orderId,
      amount,
      status: PaymentStatus.pending(),
      gatewayTransactionId: null,
      createdAt: now,
      updatedAt: now,
    });
  }

  complete(gatewayTransactionId: string) {
    this._gatewayTransactionId = gatewayTransactionId;
    this._status = this._status.transitionToSucceeded();
    this._updatedAt = new Date();

    this.apply(
      new PaymentCompletedEvent(
        this._id.getValue(),
        this._orderId,
        gatewayTransactionId,
      ),
    );
  }
  static reconstitute(props: PaymentProps): Payment {
    return new Payment(props);
  }

  transitionToSucceeded() {
    if (!this.isProcessing()) {
      throw new DomainException(
        `Cannot transition to succeeded from ${this._status.getValue()} only from processing status`,
      );
    }
    return PaymentStatus.succeeded();
  }

  isProcessing(): boolean {
    return this._status.isProcessing();
  }
  isSucceeded(): boolean {
    return this._status.isSucceeded();
  }

  startCheckout() {
    if (this.isSucceeded()) {
      throw new DomainException(
        `Cannot start checkout for a payment in ${this._status.getValue()} status`,
      );
    }
    this._status = PaymentStatus.processing();
    this._updatedAt = new Date();
  }

  get id(): PaymentId {
    return this._id;
  }

  get orderId(): string {
    return this._orderId;
  }

  get amount(): Money {
    return this._amount;
  }

  get status(): PaymentStatus {
    return this._status;
  }

  get gatewayTransactionId(): string | null {
    return this._gatewayTransactionId;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }
}
