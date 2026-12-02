import { CartEntity } from '../entities/cart.entity';

export interface AddToCartParams {
  productId: string;
  size: number;
  quantity: number;
}

export interface UpdateCartItemParams {
  productId: string;
  size: number;
  quantity: number;
}

export interface RemoveCartItemParams {
  productId: string;
  size?: number;
}

export interface ICartRepository {
  getCart(): Promise<CartEntity>;
  addToCart(params: AddToCartParams): Promise<CartEntity>;
  updateCartItem(params: UpdateCartItemParams): Promise<CartEntity>;
  removeCartItem(params: RemoveCartItemParams): Promise<CartEntity>;
  clearCart(): Promise<CartEntity>;
}
