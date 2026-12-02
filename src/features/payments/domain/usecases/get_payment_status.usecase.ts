import type { PaymentResponseDto } from '../../data/models/payment.dto';
import type { IPaymentRepository } from '../repositories/payment.repository';

export class GetPaymentStatusUseCase {
  constructor(private readonly paymentRepository: IPaymentRepository) {}

  execute(transactionId: string): Promise<PaymentResponseDto> {
    return this.paymentRepository.getPaymentStatus(transactionId);
  }
}
