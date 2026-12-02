import { CartEntity } from '../entities/cart.entity';
import { AddToCartParams, ICartRepository } from '../repositories/cart.repository';

export class AddToCartUseCase {
  constructor(private readonly cartRepository: ICartRepository) {}

  execute(params: AddToCartParams): Promise<CartEntity> {
    return this.cartRepository.addToCart(params);
  }
}
