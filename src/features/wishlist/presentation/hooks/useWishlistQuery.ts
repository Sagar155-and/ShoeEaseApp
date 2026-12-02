import { useQuery } from '@tanstack/react-query';
import { useDependencies } from '../../../../di/dependenciesProvider';
import { ProductEntity } from '../../../products/domain/entities/product.entity';

export const WISHLIST_QUERY_KEY = ['wishlist'] as const;

export const useWishlistQuery = () => {
  const { getWishlistUseCase } = useDependencies();

  return useQuery<ProductEntity[], Error>({
    queryKey: WISHLIST_QUERY_KEY,
    queryFn: () => getWishlistUseCase.execute(),
    staleTime: 1000 * 60 * 2,
  });
};
