import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useDependencies } from '../../../../di/dependenciesProvider';
import {
  AddToCartParams,
  RemoveCartItemParams,
  UpdateCartItemParams,
} from '../../domain/repositories/cart.repository';
import { CART_QUERY_KEY } from './useCartQuery';

export const useAddToCartMutation = () => {
  const { addToCartUseCase } = useDependencies();
  const queryClient = useQueryClient();   // it givess acces to the centra query cache manager

  return useMutation({
    mutationFn: (params: AddToCartParams) => addToCartUseCase.execute(params),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
    },
  });
};

export const useUpdateCartItemMutation = () => {
  const { updateCartItemUseCase } = useDependencies();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: UpdateCartItemParams) =>
      updateCartItemUseCase.execute(params),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
    },
  });
};

export const useRemoveCartItemMutation = () => {
  const { removeCartItemUseCase } = useDependencies();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: RemoveCartItemParams) =>
      removeCartItemUseCase.execute(params),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
    },
  });
};

export const useClearCartMutation = () => {
  const { clearCartUseCase } = useDependencies();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => clearCartUseCase.execute(),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
    },
  });
};
