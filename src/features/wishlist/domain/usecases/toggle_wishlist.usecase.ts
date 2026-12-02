import { ToggleWishlistResult } from '../entities/wishlist.entity';
import { IWishlistRepository } from '../repositories/wishlist.repository';

export class ToggleWishlistUseCase {
  constructor(private readonly wishlistRepository: IWishlistRepository) {}

  execute(productId: string): Promise<ToggleWishlistResult> {
    return this.wishlistRepository.toggleWishlist(productId);
  }
}
