export interface SignInUserDto {
  fullName: string;
  email: string;
  phone: string;
  countryCode: string;
  gender: string;
  dateOfBirth: string;
  createdAt: string;
  updatedAt: string;
  id: string;
}

export interface SignInResponseDto {
  success: boolean;
  message: string;
  token?: string;
  accessToken?: string;
  refreshToken?: string;
  user: SignInUserDto;
}