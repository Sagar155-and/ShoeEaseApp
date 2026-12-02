export interface ProductDto {
  id: string;
  name: string;
  brand: string;
  category: string;
  targetAudience: string;
  price: number;
  originalPrice?: number;
  image: string;
  rating: number;
  reviewsCount: number;
  description: string;
  specifications?: string;
  sizes?: number[];
  isPopular?: boolean;
  isNew?: boolean;
}