import { axiosInstance } from '../../../../core/api/axiosInstance';
import type { Order } from '../../../../navigation/types';
import type { ApiEnvelope } from '../../../payments/data/models/payment.dto';

export const orderRemoteDataSource = {
  async getOrders(): Promise<Order[]> {
    const response = await axiosInstance.get<ApiEnvelope<Order[]>>('/orders');
    return response.data.data ?? [];
  },

  async getOrderById(orderId: string): Promise<Order> {
    const response = await axiosInstance.get<ApiEnvelope<Order>>(
      `/orders/${encodeURIComponent(orderId)}`
    );
    return response.data.data;
  },

  async cancelOrder(orderId: string): Promise<Order> {
    const response = await axiosInstance.post<ApiEnvelope<Order>>(
      `/orders/${encodeURIComponent(orderId)}/cancel`
    );
    return response.data.data;
  },

  async advanceOrderStep(orderId: string): Promise<Order> {
    const response = await axiosInstance.post<ApiEnvelope<Order>>(
      `/orders/${encodeURIComponent(orderId)}/advance-step`
    );
    return response.data.data;
  },
};
