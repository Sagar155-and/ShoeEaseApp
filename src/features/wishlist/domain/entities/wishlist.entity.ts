import { ProductEntity } from '../../../products/domain/entities/product.entity';

export interface ToggleWishlistResult {
  wishlisted?: boolean;
  products?: ProductEntity[];
  message?: string;
}
