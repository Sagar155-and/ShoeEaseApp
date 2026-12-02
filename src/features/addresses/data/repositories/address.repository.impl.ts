import type { DeliveryAddress } from '../../../../navigation/types';
import type { IAddressRepository } from '../../domain/repositories/address.repository';
import { addressRemoteDataSource } from '../datasources/addressRemoteDataSource';

export class AddressRepositoryImpl implements IAddressRepository {
  listAddresses(): Promise<DeliveryAddress[]> {
    return addressRemoteDataSource.listAddresses();
  }

  createAddress(input: Omit<DeliveryAddress, 'id'>): Promise<DeliveryAddress> {
    return addressRemoteDataSource.createAddress(input);
  }

  deleteAddress(addressId: string): Promise<void> {
    return addressRemoteDataSource.deleteAddress(addressId);
  }
}
