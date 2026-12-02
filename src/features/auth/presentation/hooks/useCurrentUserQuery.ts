import { useQuery } from '@tanstack/react-query';
import { useDependencies } from '../../../../di/dependenciesProvider';
import { useAuthStore } from '../../../../store/useAuthStore';
import { secureStorage } from '../../../../core/storage/secure_storage';

export const useCurrentUserQuery = (enabled = false) => {
  const { getCurrentUserUseCase } = useDependencies();
  const accessToken = useAuthStore((s) => s.accessToken);

  return useQuery({
    queryKey: ['currentUser'],
    enabled,
    queryFn: async () => {
      const token = accessToken ?? (await secureStorage.getAccessToken()) ?? '';
      return getCurrentUserUseCase.execute(token);
    },
    retry: false,
  });
};
