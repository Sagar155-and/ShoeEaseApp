export interface RefreshTokenRequestDto {
  refreshToken: string;
}

export interface RefreshTokenResponseDto {
  success?: boolean;
  message?: string;
  accessToken?: string;
  token?: string;
  refreshToken?: string;
}
