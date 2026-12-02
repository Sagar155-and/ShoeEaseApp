import { axiosInstance } from "../../../../core/api/axiosInstance";
import { ProductsResponseDto } from "../models/products.response.dto";

export const productRemoteDataSource = {
  async getHomeFeed() {
    const response = await axiosInstance.get<ProductsResponseDto>('/products');
    return response.data;
  },

  async getProducts() {
    const response = await axiosInstance.get<ProductsResponseDto>('/products');
    return response.data;
  },
};