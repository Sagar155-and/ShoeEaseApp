export interface ProductEntity {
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
  specifications?: string | Record<string, string>;
  sizes?: number[];
  isPopular?: boolean;
  isNew?: boolean;
}

