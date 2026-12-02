export interface ProfileUserDto {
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
export interface ProfileResponseDto {
    success: boolean,
    user: ProfileUserDto;
}