import { CommandBus } from '@nestjs/cqrs';
import { Test } from '@nestjs/testing';
import { describe, expect, it, vi } from 'vitest';
import { PAYMENT_GATEWAY } from '../ports/payment-gateway.port.js';
import { ConfirmPaymentCommand } from '../application/use-cases/confirm-payment/confirm-payment.command.js';
import { PaymentController } from './payment.controller.js';

describe('PaymentController webhook', () => {
  it('confirms a payment from payment_intent.succeeded', async () => {
    const commandBus = { execute: vi.fn().mockResolvedValue(undefined) };
    const paymentGateway = {
      constructWebhookEvent: vi.fn().mockReturnValue({
        type: 'payment_intent.succeeded',
        data: {
          object: {
            id: 'pi_test',
            metadata: { paymentId: 'payment_test' },
          },
        },
      }),
    };
    const moduleRef = await Test.createTestingModule({
      controllers: [PaymentController],
      providers: [
        { provide: CommandBus, useValue: commandBus },
        { provide: PAYMENT_GATEWAY, useValue: paymentGateway },
      ],
    }).compile();

    try {
      await moduleRef
        .get(PaymentController)
        .handleWebhook(Buffer.from('{}'), 'signature');

      expect(commandBus.execute).toHaveBeenCalledWith(
        new ConfirmPaymentCommand('payment_test', 'pi_test'),
      );
    } finally {
      await moduleRef.close();
    }
  });

  it('does not confirm a checkout session that is not paid', async () => {
    const commandBus = { execute: vi.fn() };
    const paymentGateway = {
      constructWebhookEvent: vi.fn().mockReturnValue({
        type: 'checkout.session.completed',
        data: {
          object: {
            payment_status: 'unpaid',
            payment_intent: 'pi_test',
            metadata: { paymentId: 'payment_test' },
          },
        },
      }),
    };
    const moduleRef = await Test.createTestingModule({
      controllers: [PaymentController],
      providers: [
        { provide: CommandBus, useValue: commandBus },
        { provide: PAYMENT_GATEWAY, useValue: paymentGateway },
      ],
    }).compile();

    try {
      await moduleRef
        .get(PaymentController)
        .handleWebhook(Buffer.from('{}'), 'signature');

      expect(commandBus.execute).not.toHaveBeenCalled();
    } finally {
      await moduleRef.close();
    }
  });

  it('confirms a checkout session only after it is paid', async () => {
    const commandBus = { execute: vi.fn().mockResolvedValue(undefined) };
    const paymentGateway = {
      constructWebhookEvent: vi.fn().mockReturnValue({
        type: 'checkout.session.completed',
        data: {
          object: {
            payment_status: 'paid',
            payment_intent: 'pi_test',
            metadata: { paymentId: 'payment_test' },
          },
        },
      }),
    };
    const moduleRef = await Test.createTestingModule({
      controllers: [PaymentController],
      providers: [
        { provide: CommandBus, useValue: commandBus },
        { provide: PAYMENT_GATEWAY, useValue: paymentGateway },
      ],
    }).compile();

    try {
      await moduleRef
        .get(PaymentController)
        .handleWebhook(Buffer.from('{}'), 'signature');

      expect(commandBus.execute).toHaveBeenCalledWith(
        new ConfirmPaymentCommand('payment_test', 'pi_test'),
      );
    } finally {
      await moduleRef.close();
    }
  });

  it('acknowledges payment intent events without payment metadata', async () => {
    const commandBus = { execute: vi.fn() };
    const paymentGateway = {
      constructWebhookEvent: vi.fn().mockReturnValue({
        type: 'payment_intent.succeeded',
        data: { object: { id: 'pi_test', metadata: {} } },
      }),
    };
    const moduleRef = await Test.createTestingModule({
      controllers: [PaymentController],
      providers: [
        { provide: CommandBus, useValue: commandBus },
        { provide: PAYMENT_GATEWAY, useValue: paymentGateway },
      ],
    }).compile();

    try {
      await expect(
        moduleRef
          .get(PaymentController)
          .handleWebhook(Buffer.from('{}'), 'signature'),
      ).resolves.toBeUndefined();
      expect(commandBus.execute).not.toHaveBeenCalled();
    } finally {
      await moduleRef.close();
    }
  });
});
