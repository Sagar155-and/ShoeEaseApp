import { CartEntity } from '../../domain/entities/cart.entity';
import {
  AddToCartParams,
  ICartRepository,
  RemoveCartItemParams,
  UpdateCartItemParams,
} from '../../domain/repositories/cart.repository';
import { cartRemoteDataSource } from '../datasources/cartRemoteDataSource';
import { CartMapper } from '../mappers/cart.mapper';

export class CartRepositoryImpl implements ICartRepository {
  async getCart(): Promise<CartEntity> {
    const dto = await cartRemoteDataSource.getCart();
    return CartMapper.toCartEntity(dto);
  }

  async addToCart(params: AddToCartParams): Promise<CartEntity> {
    const requestDto = CartMapper.toAddRequest(params);
    const dto = await cartRemoteDataSource.addToCart(requestDto);
    return CartMapper.toCartEntity(dto);
  }

  async updateCartItem(params: UpdateCartItemParams): Promise<CartEntity> {
    const requestDto = CartMapper.toUpdateRequest(params);
    const dto = await cartRemoteDataSource.updateCartItem(requestDto);
    return CartMapper.toCartEntity(dto);
  }

  async removeCartItem(params: RemoveCartItemParams): Promise<CartEntity> {
    const dto = await cartRemoteDataSource.removeCartItem(
      params.productId,
      params.size
    );
    return CartMapper.toCartEntity(dto);
  }

  async clearCart(): Promise<CartEntity> {
    const dto = await cartRemoteDataSource.clearCart();
    return CartMapper.toCartEntity(dto);
  }
}
