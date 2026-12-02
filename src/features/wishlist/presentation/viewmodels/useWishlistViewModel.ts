import { useCallback } from 'react';
import { ProductEntity } from '../../../products/domain/entities/product.entity';
import { useWishlistQuery } from '../hooks/useWishlistQuery';
import { useToggleWishlistMutation } from '../hooks/useToggleWishlistMutation';

export const useWishlistViewModel = () => {
  const {
    data: wishlist = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useWishlistQuery();

  const toggleMutation = useToggleWishlistMutation();

  const isInWishlist = useCallback(
    (productId: string) => wishlist.some((item) => item.id === productId),
    [wishlist]
  );

  const toggleWishlist = useCallback(
    (productOrId: ProductEntity | string) => {
      const productId =
        typeof productOrId === 'string' ? productOrId : productOrId.id;
      const product =
        typeof productOrId === 'string' ? undefined : productOrId;

      return toggleMutation.mutateAsync({ productId, product });
    },
    [toggleMutation]
  );

  const removeFromWishlist = useCallback(
    (productId: string) => {
      return toggleMutation.mutateAsync({ productId });
    },
    [toggleMutation]
  );

  return {
    wishlist,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
    isInWishlist,
    toggleWishlist,
    removeFromWishlist,
    isToggling: toggleMutation.isPending,
  };
};
