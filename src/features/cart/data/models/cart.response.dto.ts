import { ProductDto } from '../../../products/data/models/home_feed.response.dto';

export interface CartItemDto {
  product?: ProductDto;
  productId?: string;
  id?: string;
  _id?: string;
  name?: string;
  brand?: string;
  category?: string;
  targetAudience?: string;
  price?: number;
  originalPrice?: number;
  image?: string;
  rating?: number;
  reviewsCount?: number;
  description?: string;
  specifications?: string;
  sizes?: number[];
  size?: number;
  quantity: number;
  lineTotal?: number;
}

export interface CartSummaryDto {
  subtotal?: number;
  tax?: number;
  shipping?: number;
  deliveryFee?: number;
  total?: number;
  itemCount?: number;
}

export interface CartPayloadDto {
  items?: CartItemDto[];
  cartItems?: CartItemDto[];
  summary?: CartSummaryDto;
  subtotal?: number;
  tax?: number;
  shipping?: number;
  deliveryFee?: number;
  total?: number;
  itemCount?: number;
}

export interface CartResponseDto {
  success?: boolean;
  message?: string;
  data?: CartPayloadDto | CartItemDto[];
  items?: CartItemDto[];
  cartItems?: CartItemDto[];
  summary?: CartSummaryDto;
  subtotal?: number;
  tax?: number;
  shipping?: number;
  deliveryFee?: number;
  total?: number;
  itemCount?: number;
}
