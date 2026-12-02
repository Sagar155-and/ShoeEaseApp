import {
  InitiatePaymentParams,
  IPaymentRepository,
} from '../../domain/repositories/payment.repository';
import { paymentRemoteDataSource } from '../datasources/paymentRemoteDataSource';
import type {
  PaymentResponseDto,
  VerifyPaymentRequestDto,
} from '../models/payment.dto';

export class PaymentRepositoryImpl implements IPaymentRepository {
  initiatePayment(params: InitiatePaymentParams): Promise<PaymentResponseDto> {
    return paymentRemoteDataSource.initiatePayment(
      params.payload,
      params.idempotencyKey
    );
  }

  verifyPayment(payload: VerifyPaymentRequestDto): Promise<PaymentResponseDto> {
    return paymentRemoteDataSource.verifyPayment(payload);
  }

  getPaymentStatus(transactionId: string): Promise<PaymentResponseDto> {
    return paymentRemoteDataSource.getPaymentStatus(transactionId);
  }
}
