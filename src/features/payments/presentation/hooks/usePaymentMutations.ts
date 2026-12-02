import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useDependencies } from '../../../../di/dependenciesProvider';
import { CART_QUERY_KEY } from '../../../cart/presentation/hooks/useCartQuery';
import { ORDERS_QUERY_KEY } from '../../../orders/presentation/hooks/useOrdersQuery';
import type {
  InitiatePaymentRequestDto,
  PaymentResponseDto,
  VerifyPaymentRequestDto,
} from '../../data/models/payment.dto';

export type InitiatePaymentVariables = {
  payload: InitiatePaymentRequestDto;
  idempotencyKey: string;
};

export const useInitiatePaymentMutation = () => {
  const { initiatePaymentUseCase } = useDependencies();
  const queryClient = useQueryClient();

  return useMutation<PaymentResponseDto, Error, InitiatePaymentVariables>({
    mutationFn: (params) => initiatePaymentUseCase.execute(params),
    onSuccess: (data) => {
      if (data.status === 'COD' || data.status === 'PAID') {
        queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
        queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
      }
    },
  });
};

export const useVerifyPaymentMutation = () => {
  const { verifyPaymentUseCase } = useDependencies();
  const queryClient = useQueryClient();

  return useMutation<PaymentResponseDto, Error, VerifyPaymentRequestDto>({
    mutationFn: (payload) => verifyPaymentUseCase.execute(payload),
    onSuccess: (data) => {
      if (data.status === 'PAID') {
        queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
        queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
      }
    },
  });
};
