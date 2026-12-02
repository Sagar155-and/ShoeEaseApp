import { axiosInstance } from '../../../../core/api/axiosInstance';
import type { DeliveryAddress } from '../../../../navigation/types';
import type { ApiEnvelope } from '../../../payments/data/models/payment.dto';

export interface AddressDto {
  id: string;
  userId?: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  isDefault?: boolean;
  default?: boolean;
}

export interface CreateAddressRequestDto {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  isDefault?: boolean;
}

const mapAddressDtoToDeliveryAddress = (dto: AddressDto): DeliveryAddress => ({
  id: dto.id,
  label: 'Home',
  fullName: dto.fullName,
  phone: dto.phone,
  houseNo: dto.addressLine1,
  street: dto.addressLine2 || '',
  city: dto.city,
  state: dto.state,
  pincode: dto.postalCode,
  isDefault: Boolean(dto.isDefault ?? dto.default),
});

export const addressRemoteDataSource = {
  async listAddresses(): Promise<DeliveryAddress[]> {
    const response = await axiosInstance.get<ApiEnvelope<AddressDto[]>>('/addresses');
    const list = response.data.data ?? [];
    return list.map(mapAddressDtoToDeliveryAddress);
  },

  async createAddress(
    input: Omit<DeliveryAddress, 'id'>
  ): Promise<DeliveryAddress> {
    const payload: CreateAddressRequestDto = {
      fullName: input.fullName,
      phone: input.phone,
      addressLine1: input.houseNo,
      addressLine2: [input.street, input.landmark].filter(Boolean).join(', '),
      city: input.city,
      state: input.state,
      postalCode: input.pincode,
      country: 'India',
      isDefault: input.isDefault,
    };

    const response = await axiosInstance.post<ApiEnvelope<AddressDto>>(
      '/addresses',
      payload
    );
    return mapAddressDtoToDeliveryAddress(response.data.data);
  },

  async deleteAddress(addressId: string): Promise<void> {
    await axiosInstance.delete(`/addresses/${encodeURIComponent(addressId)}`);
  },
};
