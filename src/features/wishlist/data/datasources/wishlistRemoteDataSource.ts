import { axiosInstance } from '../../../../core/api/axiosInstance';
import { ToggleWishlistRequestDto } from '../models/wishlist.request.dto';
import {
  ToggleWishlistResponseDto,
  WishlistResponseDto,
} from '../models/wishlist.response.dto';

export const wishlistRemoteDataSource = {
  async getWishlist(): Promise<WishlistResponseDto> {
    const response = await axiosInstance.get<WishlistResponseDto>('/wishlist');
    return response.data;
  },

  async toggleWishlist(
    data: ToggleWishlistRequestDto
  ): Promise<ToggleWishlistResponseDto> {
    const response = await axiosInstance.post<ToggleWishlistResponseDto>(
      '/wishlist/toggle',
      data
    );
    return response.data;
  },
};
