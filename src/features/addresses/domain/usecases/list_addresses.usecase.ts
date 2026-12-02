import type { DeliveryAddress } from '../../../../navigation/types';
import type { IAddressRepository } from '../repositories/address.repository';

export class ListAddressesUseCase {
  constructor(private readonly addressRepository: IAddressRepository) {}

  execute(): Promise<DeliveryAddress[]> {
    return this.addressRepository.listAddresses();
  }
}
