import { IProductRepository } from '../../domain/repositories/product.repository';
import { ProductEntity } from '../../domain/entities/product.entity';

export class GetProductsUseCase {
  constructor(private repository: IProductRepository) {}
  execute(): Promise<ProductEntity[]> {
    return this.repository.getProducts();
  }
}
