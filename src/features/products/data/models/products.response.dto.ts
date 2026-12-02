import { ProductDto } from './home_feed.response.dto';

export interface ProductsResponseDto {
  success: boolean;
  source: 'mongodb' | 'in-memory';
  data: ProductDto[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
    nextPage: number | null;
    prevPage: number | null;
  };
}