import type { Order } from '../../../../navigation/types';

export type PaymentMethodDto =
  | 'PHONEPE'
  | 'GOOGLE_PAY'
  | 'PAYTM'
  | 'UPI'
  | 'CARD'
  | 'COD';

export type PaymentStatusDto =
  | 'PENDING'
  | 'PROCESSING'
  | 'PAID'
  | 'FAILED'
  | 'COD'
  | 'REFUNDED';

export type SimulateOutcomeDto = 'SUCCESS' | 'FAILED' | 'PENDING';

export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
  errorCode?: string;
}

export interface InitiatePaymentRequestDto {
  paymentMethod: PaymentMethodDto;
  addressId: string;
  upiId?: string;
  cardToken?: string;
  promoCode?: string;
  simulateOutcome?: SimulateOutcomeDto;
  simulateAsyncCallback?: boolean;
}

export interface VerifyPaymentRequestDto {
  transactionId: string;
  gatewayPaymentId?: string;
  signature?: string;
  simulateOutcome?: SimulateOutcomeDto;
}

export interface PaymentResponseDto {
  transactionId: string;
  status: PaymentStatusDto;
  paymentMethod?: PaymentMethodDto;
  amount?: number;
  currency?: string;
  gatewayOrderId?: string;
  transactionRef?: string;
  gatewayProvider?: string;
  orderId?: string;
  orderNumber?: string;
  failureReason?: string;
  order?: Order;
}
