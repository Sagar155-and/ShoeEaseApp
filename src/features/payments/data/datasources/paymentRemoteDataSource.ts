import { axiosInstance } from '../../../../core/api/axiosInstance';
import {
  ApiEnvelope,
  InitiatePaymentRequestDto,
  PaymentResponseDto,
  VerifyPaymentRequestDto,
} from '../models/payment.dto';

export const paymentRemoteDataSource = {
  async initiatePayment(
    payload: InitiatePaymentRequestDto,
    idempotencyKey: string
  ): Promise<PaymentResponseDto> {
    const response = await axiosInstance.post<ApiEnvelope<PaymentResponseDto>>(
      '/payments/initiate',
      payload,
      {
        headers: {
          'Idempotency-Key': idempotencyKey,
        },
      }
    );
    return response.data.data;
  },

  async verifyPayment(
    payload: VerifyPaymentRequestDto
  ): Promise<PaymentResponseDto> {
    const response = await axiosInstance.post<ApiEnvelope<PaymentResponseDto>>(
      '/payments/verify',
      payload
    );
    return response.data.data;
  },

  async getPaymentStatus(transactionId: string): Promise<PaymentResponseDto> {
    const response = await axiosInstance.get<ApiEnvelope<PaymentResponseDto>>(
      `/payments/${encodeURIComponent(transactionId)}/status`
    );
    return response.data.data;
  },
};
