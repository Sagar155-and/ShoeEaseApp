import { useQuery } from '@tanstack/react-query';
import { GetHomeFeedUseCase } from '../../domain/usecases/get_home_feed.usecase';
import { ProductRepositoryImpl } from '../../data/repositories/product.repository.impl';
import { ProductEntity } from '../../domain/entities/product.entity';

const repository = new ProductRepositoryImpl();
const getHomeFeedUseCase = new GetHomeFeedUseCase(repository);

export const useHomeFeedQuery = () => {
  return useQuery<ProductEntity[], Error>({
    queryKey: ['homeFeed'],
    queryFn: () => getHomeFeedUseCase.execute(),
    staleTime: 1000 * 60 * 5,
  });
};

