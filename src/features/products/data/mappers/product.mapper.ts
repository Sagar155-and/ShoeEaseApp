import { ProductDto } from '../models/home_feed.response.dto';
import { ProductEntity } from '../../domain/entities/product.entity';

export const mapProductDtoToEntity = (dto: ProductDto): ProductEntity => ({
  id: dto.id,
  name: dto.name,
  brand: dto.brand,
  category: dto.category,
  targetAudience: dto.targetAudience,
  price: dto.price,
  originalPrice: dto.originalPrice,
  image: dto.image,
  rating: dto.rating,
  reviewsCount: dto.reviewsCount,
  description: dto.description,
  specifications: dto.specifications,
  sizes: dto.sizes,
  isPopular: dto.isPopular,
  isNew: dto.isNew,
});
