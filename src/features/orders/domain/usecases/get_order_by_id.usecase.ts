import type { Order } from '../../../../navigation/types';
import type { IOrderRepository } from '../repositories/order.repository';

export class GetOrderByIdUseCase {
  constructor(private readonly orderRepository: IOrderRepository) {}

  execute(orderId: string): Promise<Order> {
    return this.orderRepository.getOrderById(orderId);
  }
}
