export interface UserEntity {
  id?: string;
  fullName: string;
  email: string;
  phone: string;
  countryCode: string;
  gender: string;
  createdAt?: string;
  updatedAt?: string;
  dateOfBirth: string;
  token: string;
  refreshToken?: string;
}
