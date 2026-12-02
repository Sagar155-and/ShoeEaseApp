import type { Order } from '../../../../navigation/types';
import type { IOrderRepository } from '../repositories/order.repository';

export class AdvanceOrderStepUseCase {
  constructor(private readonly orderRepository: IOrderRepository) {}

  execute(orderId: string): Promise<Order> {
    return this.orderRepository.advanceOrderStep(orderId);
  }
}
