import { CartEntity } from '../entities/cart.entity';
import { ICartRepository, RemoveCartItemParams } from '../repositories/cart.repository';

export class RemoveCartItemUseCase {
  constructor(private readonly cartRepository: ICartRepository) {}

  execute(params: RemoveCartItemParams): Promise<CartEntity> {
    return this.cartRepository.removeCartItem(params);
  }
}
