export interface AddToCartRequestDto {
  productId: string;
  size: number;
  quantity: number;
}

export interface UpdateCartItemRequestDto {
  productId: string;
  size: number;
  quantity: number;
}
