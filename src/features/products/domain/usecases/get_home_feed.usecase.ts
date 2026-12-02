import { IProductRepository } from '../../domain/repositories/product.repository';
import { ProductEntity } from '../../domain/entities/product.entity';

export class GetHomeFeedUseCase {
  constructor(private repository: IProductRepository) {}
  execute(): Promise<ProductEntity[]> {
    return this.repository.getHomeFeed();
  }
}
