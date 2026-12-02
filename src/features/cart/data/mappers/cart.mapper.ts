import { mapProductDtoToEntity } from '../../../products/data/mappers/product.mapper';
import { ProductDto } from '../../../products/data/models/home_feed.response.dto';
import { CartEntity, CartItemEntity } from '../../domain/entities/cart.entity';
import {
  AddToCartParams,
  UpdateCartItemParams,
} from '../../domain/repositories/cart.repository';
import {
  AddToCartRequestDto,
  UpdateCartItemRequestDto,
} from '../models/cart.request.dto';
import { CartItemDto, CartPayloadDto, CartResponseDto } from '../models/cart.response.dto';

const mapCartItemDtoToEntity = (dto: CartItemDto): CartItemEntity => {
  const productSource: ProductDto = dto.product ?? {
    id: dto.productId ?? dto.id ?? dto._id ?? '',
    name: dto.name ?? 'ShoeEase Sneaker',
    brand: dto.brand ?? 'ShoeEase',
    category: dto.category ?? 'Shoes',
    targetAudience: dto.targetAudience ?? 'All',
    price: Number(dto.price ?? 0),
    originalPrice: dto.originalPrice,
    image: dto.image ?? '',
    rating: Number(dto.rating ?? 4.5),
    reviewsCount: Number(dto.reviewsCount ?? 0),
    description: dto.description ?? '',
    specifications: dto.specifications,
    sizes: dto.sizes,
  };

  const product = mapProductDtoToEntity(productSource);
  const quantity = Number(dto.quantity ?? 1);
  const size = Number(dto.size ?? product.sizes?.[0] ?? 8);

  return {
    product,
    size,
    quantity,
    lineTotal: dto.lineTotal ?? product.price * quantity,
  };
};

export const CartMapper = {
  toAddRequest(params: AddToCartParams): AddToCartRequestDto {
    return {
      productId: params.productId,
      size: params.size,
      quantity: params.quantity,
    };
  },

  toUpdateRequest(params: UpdateCartItemParams): UpdateCartItemRequestDto {
    return {
      productId: params.productId,
      size: params.size,
      quantity: params.quantity,
    };
  },

  toCartEntity(response: CartResponseDto): CartEntity {
    const payload: CartPayloadDto = Array.isArray(response.data)
      ? response
      : (response.data ?? response);
    const rawItems = Array.isArray(response.data)
      ? response.data
      : (payload.items ?? payload.cartItems ?? []);
    const items = rawItems.map(mapCartItemDtoToEntity);

    const summarySource = payload.summary ?? response.summary;
    const fallbackSubtotal = items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
    const fallbackItemCount = items.reduce((count, item) => count + item.quantity, 0);

    const subtotal = Number(
      summarySource?.subtotal ?? payload.subtotal ?? fallbackSubtotal
    );
    const tax = Number(summarySource?.tax ?? payload.tax ?? 0);
    const shipping = Number(
      summarySource?.shipping ??
        summarySource?.deliveryFee ??
        payload.shipping ??
        payload.deliveryFee ??
        0
    );
    const total = Number(
      summarySource?.total ?? payload.total ?? subtotal + tax + shipping
    );
    const itemCount = Number(
      summarySource?.itemCount ?? payload.itemCount ?? fallbackItemCount
    );

    return {
      items,
      summary: {
        subtotal,
        tax,
        shipping,
        total,
        itemCount,
      },
    };
  },
};
