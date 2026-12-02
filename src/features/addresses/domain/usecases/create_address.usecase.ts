import type { DeliveryAddress } from '../../../../navigation/types';
import type { IAddressRepository } from '../repositories/address.repository';

export class CreateAddressUseCase {
  constructor(private readonly addressRepository: IAddressRepository) {}

  execute(input: Omit<DeliveryAddress, 'id'>): Promise<DeliveryAddress> {
    return this.addressRepository.createAddress(input);
  }
}
