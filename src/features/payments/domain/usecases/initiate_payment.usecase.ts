import type { PaymentResponseDto } from '../../data/models/payment.dto';
import type {
  InitiatePaymentParams,
  IPaymentRepository,
} from '../repositories/payment.repository';

export class InitiatePaymentUseCase {
  constructor(private readonly paymentRepository: IPaymentRepository) {}

  execute(params: InitiatePaymentParams): Promise<PaymentResponseDto> {
    return this.paymentRepository.initiatePayment(params);
  }
}
