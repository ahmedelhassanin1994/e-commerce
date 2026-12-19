import { describe, expect, it, vi } from 'vitest';
import { EventPublisher } from '@nestjs/cqrs';
import {
  ApplicationException,
  ApplicationExceptionType,
} from '../../../../shared/domain/excptions/application.excptions.js';
import type { CustomerPort } from '../../ports/customer.port.js';
import type { OrderRepositoryPort } from '../../ports/order.repository.port.js';
import type { ProductPort } from '../../ports/product.port.js';
import { PlaceOrderCommand } from './place-order.command.js';
import { PlaceOrderHandler } from './place-order.handler.js';

function createCommand(quantity = 3): PlaceOrderCommand {
  return new PlaceOrderCommand(
    'customer-1',
    [
      {
        productId: 'product-1',
        productName: 'Keyboard',
        unitPrice: 89.99,
        currency: 'USD',
        quantity,
      },
    ],
    '1 Main St',
    'Cairo',
    'Cairo',
    '11511',
    'EG',
  );
}

function createDependencies(stock: number) {
  let availableStock = stock;
  const orderRepository: OrderRepositoryPort = {
    save: vi.fn(async () => {}),
    findById: vi.fn(async () => null),
    findByCustomerId: vi.fn(async () => []),
    findAll: vi.fn(async () => []),
    delete: vi.fn(async () => {}),
  };
  const customerPort: CustomerPort = {
    exists: vi.fn(async () => true),
  };
  const productPort: ProductPort = {
    exists: vi.fn(async () => true),
    decreaseStock: vi.fn(async (_productId: string, quantity: number) => {
      if (availableStock < quantity) {
        return false;
      }
      availableStock -= quantity;
      return true;
    }),
    increaseStock: vi.fn(async (_productId: string, quantity: number) => {
      availableStock += quantity;
    }),
  };
  const eventPublisher = {
    mergeObjectContext: vi.fn((aggregate) => aggregate),
  } as unknown as EventPublisher;

  return {
    handler: new PlaceOrderHandler(
      orderRepository,
      eventPublisher,
      customerPort,
      productPort,
    ),
    orderRepository,
    productPort,
  };
}

describe('PlaceOrderHandler', () => {
  it('places an order when enough stock is available', async () => {
    const { handler, orderRepository, productPort } = createDependencies(5);

    await handler.execute(createCommand(3));

    expect(productPort.decreaseStock).toHaveBeenCalledWith('product-1', 3);
    expect(orderRepository.save).toHaveBeenCalledOnce();
  });

  it('rejects an order when requested quantity exceeds stock', async () => {
    const { handler, orderRepository } = createDependencies(2);

    await expect(handler.execute(createCommand(3))).rejects.toMatchObject({
      code: ApplicationExceptionType.CONFLICT_ERROR,
    } satisfies Partial<ApplicationException>);
    expect(orderRepository.save).not.toHaveBeenCalled();
  });

  it('sums duplicate product lines when checking stock', async () => {
    const { handler, orderRepository, productPort } = createDependencies(3);
    const command = createCommand(2);
    command.items.push({ ...command.items[0] });

    await expect(handler.execute(command)).rejects.toBeInstanceOf(
      ApplicationException,
    );
    expect(productPort.decreaseStock).toHaveBeenCalledWith('product-1', 4);
    expect(orderRepository.save).not.toHaveBeenCalled();
  });

  it('restores reserved stock if saving the order fails', async () => {
    const { handler, orderRepository, productPort } = createDependencies(5);
    vi.mocked(orderRepository.save).mockRejectedValue(new Error('save failed'));

    await expect(handler.execute(createCommand(3))).rejects.toThrow(
      'save failed',
    );

    expect(productPort.increaseStock).toHaveBeenCalledWith('product-1', 3);
  });
});
