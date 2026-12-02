import { mapProductDtoToEntity } from '../../../products/data/mappers/product.mapper';
import { ProductDto } from '../../../products/data/models/home_feed.response.dto';
import { ProductEntity } from '../../../products/domain/entities/product.entity';
import { ToggleWishlistResult } from '../../domain/entities/wishlist.entity';
import { ToggleWishlistRequestDto } from '../models/wishlist.request.dto';
import {
  ToggleWishlistResponseDto,
  WishlistEntryDto,
  WishlistResponseDto,
} from '../models/wishlist.response.dto';

const extractProductDto = (entry: WishlistEntryDto): ProductDto | null => {
  if ('product' in entry && entry.product) {
    return entry.product;
  }
  if ('id' in entry || 'name' in entry) {
    return entry as ProductDto;
  }
  return null;
};

const extractEntries = (dto: WishlistResponseDto): WishlistEntryDto[] | undefined => {
  if (Array.isArray(dto.data)) {
    return dto.data;
  }
  if (dto.data && typeof dto.data === 'object') {
    return dto.data.items ?? dto.data.products ?? dto.data.wishlist;
  }
  return dto.wishlist ?? dto.products ?? dto.items;
};

export const WishlistMapper = {
  toToggleRequest(productId: string): ToggleWishlistRequestDto {
    return { productId };
  },

  toWishlistEntities(dto: WishlistResponseDto): ProductEntity[] {
    const entries = extractEntries(dto) ?? [];
    return entries
      .map(extractProductDto)
      .filter((item): item is ProductDto => item !== null)
      .map(mapProductDtoToEntity);
  },

  toToggleResult(dto: ToggleWishlistResponseDto): ToggleWishlistResult {
    const entries = extractEntries(dto);
    const products = entries
      ? entries
          .map(extractProductDto)
          .filter((item): item is ProductDto => item !== null)
          .map(mapProductDtoToEntity)
      : undefined;

    return {
      wishlisted: dto.wishlisted ?? dto.isWishlisted ?? dto.added,
      products,
      message: dto.message,
    };
  },
};
