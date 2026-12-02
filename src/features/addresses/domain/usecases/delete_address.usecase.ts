import type { IAddressRepository } from '../repositories/address.repository';

export class DeleteAddressUseCase {
  constructor(private readonly addressRepository: IAddressRepository) {}

  execute(addressId: string): Promise<void> {
    return this.addressRepository.deleteAddress(addressId);
  }
}
