import axios from 'axios';
import { axiosInstance } from '../../../../core/api/axiosInstance';
import { ProfileResponseDto } from '../models/profile.response.dto';
import {RefreshTokenRequestDto, RefreshTokenResponseDto,} from '../models/refresh_token.dto';
import { SignInRequestDto } from '../models/signin.request.dto';
import { SignInResponseDto } from '../models/signin.response.dto';
import { SignupRequestDto } from '../models/signup.request.dto';
import { SignupResponseDto } from '../models/signup.response.dto';

export const signupApi = async (data: SignupRequestDto): Promise<SignupResponseDto> => {
  const response = await axiosInstance.post<SignupResponseDto>('/auth/signup', data);
  return response.data;
};

export const signinApi = async (data: SignInRequestDto,): Promise<SignInResponseDto> => {
  const response = await axiosInstance.post<SignInResponseDto>('/auth/login',data,);
  console.log(response);
  return response.data;
};

export const getCurrentUserApi = async (): Promise<ProfileResponseDto> => {
  const response = await axiosInstance.get<ProfileResponseDto>('/auth/me');

  return response.data;
};

export const refreshTokenApi = async (data: RefreshTokenRequestDto,): Promise<RefreshTokenResponseDto> => {
  const response = await axios.post<RefreshTokenResponseDto>('/auth/refresh', data,);
  return response.data;
};

