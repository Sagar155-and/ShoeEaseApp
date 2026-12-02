import type { Order } from '../../../../navigation/types';

export interface IOrderRepository {
  getOrders(): Promise<Order[]>;
  getOrderById(orderId: string): Promise<Order>;
  cancelOrder(orderId: string): Promise<Order>;
  advanceOrderStep(orderId: string): Promise<Order>;
}
