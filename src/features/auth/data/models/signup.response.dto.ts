export interface SignupUserDto {
  id?: string;
  fullName: string;
  email: string;
  phone?: string;
  countryCode?: string;
  gender?: string;
  dateOfBirth?: string;
}

export interface SignupResponseDto {
  success: boolean;
  message?: string;
  token?: string;
  accessToken?: string;
  refreshToken?: string;
  user: SignupUserDto;
}
