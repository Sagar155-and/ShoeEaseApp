import { ProductEntity } from '../../../products/domain/entities/product.entity';

export interface CartItemEntity {
  product: ProductEntity;
  size: number;
  quantity: number;
  lineTotal?: number;
}

export interface CartSummaryEntity {
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  itemCount: number;
}

export interface CartEntity {
  items: CartItemEntity[];
  summary: CartSummaryEntity;
}
