import { ProductEntity } from "../../domain/entities/product.entity";
import { IProductRepository } from "../../domain/repositories/product.repository";
import { productRemoteDataSource } from "../datasources/productRemoteDataSource";
import { mapProductDtoToEntity } from "../mappers/product.mapper";

export class ProductRepositoryImpl implements IProductRepository {
  async getHomeFeed(): Promise<ProductEntity[]> {
    const dto = await productRemoteDataSource.getHomeFeed();

    return dto.data.map(mapProductDtoToEntity);
  }

  async getProducts(): Promise<ProductEntity[]> {
    const dto = await productRemoteDataSource.getProducts();

    return dto.data.map(mapProductDtoToEntity);
  }
}