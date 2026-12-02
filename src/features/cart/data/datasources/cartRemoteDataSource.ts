import { axiosInstance } from '../../../../core/api/axiosInstance';
import {
  AddToCartRequestDto,
  UpdateCartItemRequestDto,
} from '../models/cart.request.dto';
import { CartResponseDto } from '../models/cart.response.dto';

export const cartRemoteDataSource = {
  async getCart(): Promise<CartResponseDto> {
    const response = await axiosInstance.get<CartResponseDto>('/cart');
    return response.data;
  },

  async addToCart(data: AddToCartRequestDto): Promise<CartResponseDto> {
    const response = await axiosInstance.post<CartResponseDto>('/cart', data);
    return response.data;
  },

  async updateCartItem(data: UpdateCartItemRequestDto): Promise<CartResponseDto> {
    const response = await axiosInstance.put<CartResponseDto>('/cart', data);
    return response.data;
  },

  async removeCartItem(productId: string, size?: number): Promise<CartResponseDto> {
    const response = await axiosInstance.delete<CartResponseDto>(
      `/cart/${encodeURIComponent(productId)}`,
      {
        params: size !== undefined ? { size } : undefined,
      }
    );
    return response.data;
  },

  async clearCart(): Promise<CartResponseDto> {
    const response = await axiosInstance.delete<CartResponseDto>('/cart');
    return response.data;
  },
};
