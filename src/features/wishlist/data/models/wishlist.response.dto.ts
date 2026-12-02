import { ProductDto } from '../../../products/data/models/home_feed.response.dto';

export interface WishlistItemWrapperDto {
  product?: ProductDto;
}

export type WishlistEntryDto = ProductDto | WishlistItemWrapperDto;

export interface WishlistDataContainerDto {
  items?: WishlistEntryDto[];
  products?: WishlistEntryDto[];
  wishlist?: WishlistEntryDto[];
}

export interface WishlistResponseDto {
  success?: boolean;
  message?: string;
  data?: WishlistEntryDto[] | WishlistDataContainerDto;
  wishlist?: WishlistEntryDto[];
  products?: WishlistEntryDto[];
  items?: WishlistEntryDto[];
}

export interface ToggleWishlistResponseDto extends WishlistResponseDto {
  wishlisted?: boolean;
  isWishlisted?: boolean;
  added?: boolean;
}
