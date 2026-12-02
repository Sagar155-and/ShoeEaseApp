import { ProductEntity } from '../../../products/domain/entities/product.entity';
import { IWishlistRepository } from '../repositories/wishlist.repository';

export class GetWishlistUseCase {
  constructor(private readonly wishlistRepository: IWishlistRepository) {}

  execute(): Promise<ProductEntity[]> {
    return this.wishlistRepository.getWishlist();
  }
}
