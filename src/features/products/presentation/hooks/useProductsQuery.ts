import { useQuery } from '@tanstack/react-query';
import { useDependencies } from '../../../../di/dependenciesProvider';
import type { ProductEntity } from '../../domain/entities/product.entity';

export const PRODUCTS_QUERY_KEY = ['products'] as const;

export const useProductsQuery = () => {
  const { getProductsUseCase } = useDependencies();

  return useQuery<ProductEntity[], Error>({
    queryKey: PRODUCTS_QUERY_KEY,
    queryFn: () => getProductsUseCase.execute(),
    staleTime: 1000 * 60 * 5,
  });
};
