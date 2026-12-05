import { Inject, Injectable } from '@nestjs/common';
import { PaymentRepository } from '../../application/ports/payment.repository.port.js';
import { UniqueId } from '../../../shared/domain/value-objects/unique-entity-id.js';
import { Payment } from '../../domain/entities/payment.entity.js';
import { PaymentId } from '../../domain/value-objects/payment-id.vo.js';
import {
  DRIZZLE,
  type DrizzleDb,
} from '../../../shared/infrastructure/database/postgres/drizzle.providor.js';
import { payments } from '../../../shared/infrastructure/database/postgres/schema/payments.schema.js';
import { Money } from '../../../shared/domain/value-objects/money.vo.js';
import { PaymentStatus } from '../../domain/value-objects/payment-status.vo.js';
import { eq } from 'drizzle-orm';

@Injectable()
export class DrizzlePaymentRepository implements PaymentRepository {
  constructor(@Inject(DRIZZLE) private readonly db: DrizzleDb) {}

  async save(payment: Payment): Promise<void> {
    const row = DrizzlePaymentRepository.toPersistence(payment);
    await this.db
      .insert(payments)
      .values(row)
      .onConflictDoUpdate({
        target: payments.id,
        set: {
          orderId: row.orderId,
          amount: row.amount,
          currency: row.currency,
          status: row.status,
          gatewayTransactionId: row.gatewayTransactionId,
          updatedAt: row.updatedAt,
        },
      });
  }
  async findByOrderId(orderId: UniqueId): Promise<Payment | null> {
    const row = await this.db.query.payments.findFirst({
      where: eq(payments.orderId, orderId.getValue()),
    });

    if (!row) return null;

    return DrizzlePaymentRepository.toDomain(row);
  }

  async findById(id: PaymentId): Promise<Payment | null> {
    const row = await this.db.query.payments.findFirst({
      where: eq(payments.id, id.getValue()),
    });

    if (!row) return null;

    return DrizzlePaymentRepository.toDomain(row);
  }

  private static toDomain(row: typeof payments.$inferSelect): Payment {
    return Payment.reconstitute({
      id: new PaymentId(row.id),
      orderId: row.orderId,
      amount: Money.create(row.amount / 100, row.currency),
      status: PaymentStatus.fromString(row.status),
      gatewayTransactionId: row.gatewayTransactionId,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  private static toPersistence(payment: Payment): typeof payments.$inferSelect {
    return {
      id: payment.id.getValue(),
      orderId: payment.orderId,
      amount: payment.amount.toCents(),
      currency: payment.amount.getCurrency(),
      status: payment.status.getValue(),
      gatewayTransactionId: payment.gatewayTransactionId,
      createdAt: payment.createdAt,
      updatedAt: payment.updatedAt,
    };
  }
}
