import { Inject, Injectable } from '@nestjs/common';
import { ProductPort } from '../../application/ports/product.port.js';
import {
  PRODUCT_REPOSITORY,
  ProductRepository,
} from '../../../product/application/ports/product.repository.js';
import { ProductId } from '../../../product/domain/value-objects/product-id.vo.js';

@Injectable()
export class ProductAdapter implements ProductPort {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
  ) {}
  async exists(productId: string): Promise<boolean> {
    const product = await this.productRepository.findById(
      new ProductId(productId),
    );
    return product != null;
  }

  decreaseStock(productId: string, quantity: number): Promise<boolean> {
    return this.productRepository.decreaseStock(
      new ProductId(productId),
      quantity,
    );
  }

  increaseStock(productId: string, quantity: number): Promise<void> {
    return this.productRepository.increaseStock(
      new ProductId(productId),
      quantity,
    );
  }
}
