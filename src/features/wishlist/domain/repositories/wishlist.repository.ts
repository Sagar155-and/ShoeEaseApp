import { ProductEntity } from '../../../products/domain/entities/product.entity';
import { ToggleWishlistResult } from '../entities/wishlist.entity';

export interface IWishlistRepository {
  getWishlist(): Promise<ProductEntity[]>;
  toggleWishlist(productId: string): Promise<ToggleWishlistResult>;
}
