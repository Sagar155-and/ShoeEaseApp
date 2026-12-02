import { CartEntity } from '../entities/cart.entity';
import { ICartRepository, UpdateCartItemParams } from '../repositories/cart.repository';

export class UpdateCartItemUseCase {
  constructor(private readonly cartRepository: ICartRepository) {}

  execute(params: UpdateCartItemParams): Promise<CartEntity> {
    return this.cartRepository.updateCartItem(params);
  }
}
