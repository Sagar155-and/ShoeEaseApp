import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useDependencies } from '../../../../di/dependenciesProvider';
import type { Order } from '../../../../navigation/types';

export const ORDERS_QUERY_KEY = ['orders'] as const;
export const orderQueryKey = (orderId: string) => ['orders', orderId] as const;

export const useOrdersQuery = () => {
  const { getOrdersUseCase } = useDependencies();

  return useQuery<Order[], Error>({
    queryKey: ORDERS_QUERY_KEY,
    queryFn: () => getOrdersUseCase.execute(),
    staleTime: 1000 * 30,
  });
};

export const useOrderQuery = (orderId: string) => {
  const { getOrderByIdUseCase } = useDependencies();

  return useQuery<Order, Error>({
    queryKey: orderQueryKey(orderId),
    queryFn: () => getOrderByIdUseCase.execute(orderId),
    enabled: Boolean(orderId),
    staleTime: 1000 * 15,
  });
};

export const useCancelOrderMutation = () => {
  const { cancelOrderUseCase } = useDependencies();
  const queryClient = useQueryClient();

  return useMutation<Order, Error, string>({
    mutationFn: (orderId) => cancelOrderUseCase.execute(orderId),
    onSuccess: (updatedOrder) => {
      queryClient.setQueryData(orderQueryKey(updatedOrder.id), updatedOrder);
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
    },
  });
};

export const useAdvanceOrderStepMutation = () => {
  const { advanceOrderStepUseCase } = useDependencies();
  const queryClient = useQueryClient();

  return useMutation<Order, Error, string>({
    mutationFn: (orderId) => advanceOrderStepUseCase.execute(orderId),
    onSuccess: (updatedOrder) => {
      queryClient.setQueryData(orderQueryKey(updatedOrder.id), updatedOrder);
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
    },
  });
};
