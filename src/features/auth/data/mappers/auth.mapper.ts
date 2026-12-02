import { UserEntity } from '../../domain/entities/user.entity';
import { SignupParams, SignInParams } from '../../domain/repositories/auth.repository';
import { ProfileResponseDto } from '../models/profile.response.dto';
import { SignInRequestDto } from '../models/signin.request.dto';
import { SignInResponseDto } from '../models/signin.response.dto';

import { SignupRequestDto } from '../models/signup.request.dto';
import { SignupResponseDto } from '../models/signup.response.dto';


export class AuthMapper {
  static toSignupRequest(params: SignupParams): SignupRequestDto {
    return {
      fullName: params.fullName,
      email: params.email,
      phone: params.phone,
      countryCode: params.countryCode,
      gender: params.gender,
      dateOfBirth: params.dateOfBirth,
      password: params.password,
    };
  }

  static toSignInRequest(params: SignInParams): SignInRequestDto {
    return {
      email: params.email,
      password: params.password,
    };
  }

  static toUserEntity(dto: SignupResponseDto): UserEntity {
    return {
      id: dto.user.id,
      fullName: dto.user.fullName,
      email: dto.user.email,
      phone: dto.user.phone ?? '',
      countryCode: dto.user.countryCode ?? '',
      gender: dto.user.gender ?? '',
      dateOfBirth: dto.user.dateOfBirth ?? '',
      token: dto.accessToken ?? dto.token ?? '',
      refreshToken: dto.refreshToken,
    };
  }

  static toLoginUserEntity(dto: SignInResponseDto): UserEntity {
    return {
      id: dto.user.id,
      fullName: dto.user.fullName,
      email: dto.user.email,
      phone: dto.user.phone ?? '',
      countryCode: dto.user.countryCode ?? '',
      gender: dto.user.gender ?? '',
      dateOfBirth: dto.user.dateOfBirth ?? '',
      token: dto.accessToken ?? dto.token ?? '',
      refreshToken: dto.refreshToken,
    };
  }

  static toCurrentUserEntity(
    dto: ProfileResponseDto,
    token: string,
  ): UserEntity {
    return {
      token,
      fullName: dto.user.fullName,
      email: dto.user.email,
      phone: dto.user.phone,
      countryCode: dto.user.countryCode,
      gender: dto.user.gender,
      dateOfBirth: dto.user.dateOfBirth,
      createdAt: dto.user.createdAt,
      updatedAt: dto.user.updatedAt,
      id: dto.user.id,
    };
  }
}