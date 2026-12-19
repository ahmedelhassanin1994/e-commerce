import {
  Body,
  Controller,
  Headers,
  Inject,
  Logger,
  Post,
  RawBody,
} from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import {
  PAYMENT_GATEWAY,
  PaymentGatewayPort,
} from '../ports/payment-gateway.port.js';
import { CreatePaymentDto } from './dtos/create-payment.dto.js';
import { CreatePaymentCommand } from '../application/use-cases/create-payment/create-payment.command.js';
import { ConfirmPaymentCommand } from '../application/use-cases/confirm-payment/confirm-payment.command.js';
import { Stripe } from 'stripe';

@Controller('payments')
export class PaymentController {
  private readonly logger = new Logger(PaymentController.name);

  constructor(
    private readonly commandBus: CommandBus,
    @Inject(PAYMENT_GATEWAY)
    private readonly paymentGateway: PaymentGatewayPort,
  ) {}

  @Post()
  async createPayment(@Body() dto: CreatePaymentDto) {
    return this.commandBus.execute(
      new CreatePaymentCommand(dto.orderId, dto.successUrl, dto.cancelUrl),
    );
  }

  @Post('webhook')
  async handleWebhook(
    @RawBody() payload: Buffer,
    @Headers('stripe-signature') signature: string,
  ) {
    const event = this.paymentGateway.constructWebhookEvent(payload, signature);
    this.logger.log(`Got Stripe webhook event: ${event.type}`);

    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded': {
        const session = event.data.object;
        if (session.payment_status !== 'paid') {
          break;
        }

        const paymentId = session.metadata?.paymentId;
        const gatewayTransactionId =
          typeof session.payment_intent === 'string'
            ? session.payment_intent
            : session.payment_intent?.id;

        if (paymentId && gatewayTransactionId) {
          await this.commandBus.execute(
            new ConfirmPaymentCommand(paymentId, gatewayTransactionId),
          );
        }
        break;
      }
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object;
        const paymentId = paymentIntent.metadata?.paymentId;

        if (paymentId) {
          await this.commandBus.execute(
            new ConfirmPaymentCommand(paymentId, paymentIntent.id),
          );
        }
        break;
      }
      case 'refund.updated': {
        const refund = event.data.object as Stripe.Refund;

        break;
      }

      case 'charge.refunded': {
        const charge = event.data.object as Stripe.Charge;

        break;
      }
      default:
        break;
    }
  }
}
