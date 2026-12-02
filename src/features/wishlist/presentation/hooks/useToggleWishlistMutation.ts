import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useDependencies } from '../../../../di/dependenciesProvider';
import { ProductEntity } from '../../../products/domain/entities/product.entity';
import { WISHLIST_QUERY_KEY } from './useWishlistQuery';

export interface ToggleWishlistVariables {
  productId: string;
  product?: ProductEntity;
}

export const useToggleWishlistMutation = () => {
  const { toggleWishlistUseCase } = useDependencies();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId }: ToggleWishlistVariables) =>
      toggleWishlistUseCase.execute(productId),

    onMutate: async ({ productId, product }) => {
      await queryClient.cancelQueries({ queryKey: WISHLIST_QUERY_KEY });
      const previousWishlist =
        queryClient.getQueryData<ProductEntity[]>(WISHLIST_QUERY_KEY);

      if (previousWishlist) {
        const exists = previousWishlist.some((item) => item.id === productId);
        const nextWishlist = exists
          ? previousWishlist.filter((item) => item.id !== productId)
          : product
          ? [product, ...previousWishlist]
          : previousWishlist;
        queryClient.setQueryData<ProductEntity[]>(
          WISHLIST_QUERY_KEY,
          nextWishlist
        );
      }

      return { previousWishlist };
    },

    onSuccess: (result) => {
      if (result.products) {
        queryClient.setQueryData<ProductEntity[]>(
          WISHLIST_QUERY_KEY,
          result.products
        );
      }
    },

    onError: (_err, _variables, context) => {
      if (context?.previousWishlist) {
        queryClient.setQueryData<ProductEntity[]>(
          WISHLIST_QUERY_KEY,
          context.previousWishlist
        );
      }
    },

    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: WISHLIST_QUERY_KEY });
    },
  });
};
