import type { Order } from '../../../../navigation/types';
import type { IOrderRepository } from '../repositories/order.repository';

export class GetOrdersUseCase {
  constructor(private readonly orderRepository: IOrderRepository) {}

  execute(): Promise<Order[]> {
    return this.orderRepository.getOrders();
  }
}
