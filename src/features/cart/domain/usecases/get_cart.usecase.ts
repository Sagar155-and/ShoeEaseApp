import { CartEntity } from '../entities/cart.entity';
import { ICartRepository } from '../repositories/cart.repository';

export class GetCartUseCase {
  constructor(private readonly cartRepository: ICartRepository) {}

  execute(): Promise<CartEntity> {
    return this.cartRepository.getCart();
  }
}
