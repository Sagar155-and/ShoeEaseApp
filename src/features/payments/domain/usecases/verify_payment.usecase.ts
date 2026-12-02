import type {
  PaymentResponseDto,
  VerifyPaymentRequestDto,
} from '../../data/models/payment.dto';
import type { IPaymentRepository } from '../repositories/payment.repository';

export class VerifyPaymentUseCase {
  constructor(private readonly paymentRepository: IPaymentRepository) {}

  execute(payload: VerifyPaymentRequestDto): Promise<PaymentResponseDto> {
    return this.paymentRepository.verifyPayment(payload);
  }
}
