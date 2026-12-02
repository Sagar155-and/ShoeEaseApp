import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { SignInParams } from '../../domain/repositories/auth.repository';
// import { signInUseCase } from '../../../../di/authDependencies';
import { useAuthStore } from '../../../../store/useAuthStore';
import { useDependencies } from '../../../../di/dependenciesProvider';
import { secureStorage } from '../../../../core/storage/secure_storage';
import { CART_QUERY_KEY } from '../../../cart/presentation/hooks/useCartQuery';
import { WISHLIST_QUERY_KEY } from '../../../wishlist/presentation/hooks/useWishlistQuery';


export const useSignInMutation = () => {
  const { signInUseCase } = useDependencies();
  const setAuth = useAuthStore((state) => state.setAuth);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: SignInParams) =>
      signInUseCase.execute(params),

    onSuccess: async (user) => {
      if (user.token) {
        await secureStorage.saveAccessToken(user.token);
      }
      if (user.refreshToken) {
        await secureStorage.saveRefreshToken(user.refreshToken);
      }
      setAuth(user, user.token);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: WISHLIST_QUERY_KEY }),
      ]);
    },
  });
};
