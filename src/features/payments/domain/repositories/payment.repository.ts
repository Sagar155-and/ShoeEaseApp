import type {
  InitiatePaymentRequestDto,
  PaymentResponseDto,
  VerifyPaymentRequestDto,
} from '../../data/models/payment.dto';

export interface InitiatePaymentParams {
  payload: InitiatePaymentRequestDto;
  idempotencyKey: string;
}

export interface IPaymentRepository {
  initiatePayment(params: InitiatePaymentParams): Promise<PaymentResponseDto>;
  verifyPayment(payload: VerifyPaymentRequestDto): Promise<PaymentResponseDto>;
  getPaymentStatus(transactionId: string): Promise<PaymentResponseDto>;
}
