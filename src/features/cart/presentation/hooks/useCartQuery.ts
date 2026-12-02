import { useQuery } from '@tanstack/react-query';
import { useDependencies } from '../../../../di/dependenciesProvider';
import { CartEntity } from '../../domain/entities/cart.entity';

export const CART_QUERY_KEY = ['cart'] as const;

export const emptyCartEntity: CartEntity = {
  items: [],
  summary: {
    subtotal: 0,
    tax: 0,
    shipping: 0,
    total: 0,
    itemCount: 0,
  },
};

export const useCartQuery = () => {
  const { getCartUseCase } = useDependencies();

  return useQuery<CartEntity, Error>({
    queryKey: CART_QUERY_KEY,
    queryFn: () => getCartUseCase.execute(),
    staleTime: 1000 * 60 * 2,
  });
};
