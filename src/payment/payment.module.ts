import { Module } from '@nestjs/common';
import { PAYMENT_REPOSITORY } from './application/ports/payment.repository.port.js';
import { DrizzlePaymentRepository } from './infrastructure/adapters/drizzle-payment.repository.js';
import { PAYMENT_GATEWAY } from './ports/payment-gateway.port.js';
import { StripePaymentAdapter } from './infrastructure/adapters/stripe-payment.adapter.js';
import { ORDER_PRICING } from './application/ports/order-pricing.port.js';
import { OrderPricingAdapter } from './infrastructure/adapters/order-pricing.adapter.js';
import { OrderModule } from '../order/order.module.js';
import { PaymentController } from './presentation/payment.controller.js';
import { CommandHandlers } from './application/use-cases/index.js';

@Module({
  imports: [OrderModule],
  controllers: [PaymentController],
  providers: [
    ...CommandHandlers,

    {
      provide: PAYMENT_REPOSITORY,
      useClass: DrizzlePaymentRepository,
    },
    {
      provide: PAYMENT_GATEWAY,
      useClass: StripePaymentAdapter,
    },

    {
      provide: ORDER_PRICING,
      useClass: OrderPricingAdapter, // Assuming you have an OrderPricingAdapter class
    },
  ],
})
export class PaymentModule {}
