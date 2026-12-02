import type { DeliveryAddress } from '../../../../navigation/types';

export interface IAddressRepository {
  listAddresses(): Promise<DeliveryAddress[]>;
  createAddress(input: Omit<DeliveryAddress, 'id'>): Promise<DeliveryAddress>;
  deleteAddress(addressId: string): Promise<void>;
}
