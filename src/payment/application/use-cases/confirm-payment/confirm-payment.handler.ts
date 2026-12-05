import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import { ConfirmPaymentCommand } from './confirm-payment.command.js';
import {
  PAYMENT_REPOSITORY,
  PaymentRepository,
} from '../../ports/payment.repository.port.js';
import { Inject, Logger } from '@nestjs/common';
import { PaymentId } from '../../../domain/value-objects/payment-id.vo.js';
import {
  ApplicationException,
  ApplicationExceptionType,
} from '../../../../shared/domain/excptions/application.excptions.js';

@CommandHandler(ConfirmPaymentCommand)
export class ConfirmPaymentHandler implements ICommandHandler<
  ConfirmPaymentCommand,
  void
> {
  constructor(
    @Inject(PAYMENT_REPOSITORY)
    private readonly paymentRepository: PaymentRepository,
    private readonly eventPublisher: EventPublisher,
  ) {}

  async execute(command: ConfirmPaymentCommand): Promise<void> {
    const payment = await this.paymentRepository.findById(
      new PaymentId(command.paymentId),
    );

    if (!payment) {
      throw new ApplicationException(
        `Payment with ID ${command.paymentId} not found`,
        ApplicationExceptionType.NOT_FOUND_ERROR,
      );
    }

    if (payment.status.isSucceeded()) {
      return;
    }

    const tracked = this.eventPublisher.mergeObjectContext(payment);

    tracked.complete(command.gatewayTransactionId);

    await this.paymentRepository.save(tracked);

    tracked.commit();
  }
}
