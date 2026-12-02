import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useDependencies } from '../../../../di/dependenciesProvider';
import type { DeliveryAddress } from '../../../../navigation/types';

export const ADDRESSES_QUERY_KEY = ['addresses'] as const;

export const useAddressesQuery = () => {
  const { listAddressesUseCase } = useDependencies();

  return useQuery<DeliveryAddress[], Error>({
    queryKey: ADDRESSES_QUERY_KEY,
    queryFn: () => listAddressesUseCase.execute(),
    staleTime: 1000 * 60 * 2,
  });
};

export const useCreateAddressMutation = () => {
  const { createAddressUseCase } = useDependencies();
  const queryClient = useQueryClient();

  return useMutation<DeliveryAddress, Error, Omit<DeliveryAddress, 'id'>>({
    mutationFn: (input) => createAddressUseCase.execute(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADDRESSES_QUERY_KEY });
    },
  });
};

export const useDeleteAddressMutation = () => {
  const { deleteAddressUseCase } = useDependencies();
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (addressId) => deleteAddressUseCase.execute(addressId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADDRESSES_QUERY_KEY });
    },
  });
};
