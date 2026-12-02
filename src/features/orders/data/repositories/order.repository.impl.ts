import type { Order } from '../../../../navigation/types';
import type { IOrderRepository } from '../../domain/repositories/order.repository';
import { orderRemoteDataSource } from '../datasources/orderRemoteDataSource';

export class OrderRepositoryImpl implements IOrderRepository {
  getOrders(): Promise<Order[]> {
    return orderRemoteDataSource.getOrders();
  }

  getOrderById(orderId: string): Promise<Order> {
    return orderRemoteDataSource.getOrderById(orderId);
  }

  cancelOrder(orderId: string): Promise<Order> {
    return orderRemoteDataSource.cancelOrder(orderId);
  }

  advanceOrderStep(orderId: string): Promise<Order> {
    return orderRemoteDataSource.advanceOrderStep(orderId);
  }
}
