export const PRODUCT = Symbol('PRODUCT');

export interface ProductPort {
  exists(productId: string): Promise<boolean>;
  decreaseStock(productId: string, quantity: number): Promise<boolean>;
  increaseStock(productId: string, quantity: number): Promise<void>;
}
