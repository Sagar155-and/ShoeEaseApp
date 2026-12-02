import { ProductEntity } from '../entities/product.entity';

export interface IProductRepository {
  getHomeFeed(): Promise<ProductEntity[]>;
  getProducts(): Promise<ProductEntity[]>;
  // getProductById(id: string): Promise<ProductEntity>;
  // getCategories(): Promise<string[]>;
}
