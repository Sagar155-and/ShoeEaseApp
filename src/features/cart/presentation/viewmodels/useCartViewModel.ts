import { useCallback } from 'react';
import { ProductEntity } from '../../../products/domain/entities/product.entity';
import { emptyCartEntity, useCartQuery } from '../hooks/useCartQuery';
import {
  useAddToCartMutation,
  useClearCartMutation,
  useRemoveCartItemMutation,
  useUpdateCartItemMutation,
} from '../hooks/useCartMutations';

type ProductLike = Pick<ProductEntity, 'id'> & { sizes?: number[] };

export const useCartViewModel = () => {
  const {
    data: cart = emptyCartEntity,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useCartQuery();

  const addMutation = useAddToCartMutation();
  const updateMutation = useUpdateCartItemMutation();
  const removeMutation = useRemoveCartItemMutation();
  const clearMutation = useClearCartMutation();

  const addToCart = useCallback(
    (productOrId: ProductLike | string, size?: number, quantity: number = 1) => {
      const productId = typeof productOrId === 'string' ? productOrId : productOrId.id;
      const chosenSize = size ?? (typeof productOrId === 'string' ? 8 : productOrId.sizes?.[0] ?? 8);  // ?? it uses right hand value only when the left hand value is null or undefined 

      return addMutation.mutateAsync({
        productId,
        size: chosenSize,
        quantity,
      });
    },
    [addMutation]
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number, size: number = 8) => {
      return updateMutation.mutateAsync({
        productId,
        size,
        quantity,
      });
    },
    [updateMutation]
  );

  const removeFromCart = useCallback(
    (productId: string, size?: number) => {
      return removeMutation.mutateAsync({
        productId,
        size,
      });
    },
    [removeMutation]
  );

  const clearCart = useCallback(() => {
    return clearMutation.mutateAsync();
  }, [clearMutation]);

  return {
    cart,
    items: cart.items,
    summary: cart.summary,
    cartCount: cart.summary.itemCount,
    cartTotal: cart.summary.subtotal,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    isMutating:
      addMutation.isPending ||
      updateMutation.isPending ||
      removeMutation.isPending ||
      clearMutation.isPending,
  };
};
