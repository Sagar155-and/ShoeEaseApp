import { ProductEntity } from '../../../products/domain/entities/product.entity';
import { ToggleWishlistResult } from '../../domain/entities/wishlist.entity';
import { IWishlistRepository } from '../../domain/repositories/wishlist.repository';
import { wishlistRemoteDataSource } from '../datasources/wishlistRemoteDataSource';
import { WishlistMapper } from '../mappers/wishlist.mapper';

export class WishlistRepositoryImpl implements IWishlistRepository {
  async getWishlist(): Promise<ProductEntity[]> {
    const dto = await wishlistRemoteDataSource.getWishlist();
    return WishlistMapper.toWishlistEntities(dto);
  }

  async toggleWishlist(productId: string): Promise<ToggleWishlistResult> {
    const requestDto = WishlistMapper.toToggleRequest(productId);
    const dto = await wishlistRemoteDataSource.toggleWishlist(requestDto);
    return WishlistMapper.toToggleResult(dto);
  }
}
