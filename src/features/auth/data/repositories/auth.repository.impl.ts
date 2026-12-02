import { UserEntity } from '../../domain/entities/user.entity';
import { IAuthRepository, SignInParams, SignupParams } from '../../domain/repositories/auth.repository';
import { getCurrentUserApi, signinApi, signupApi } from '../datasources/authRemoteDataSource';
import { AuthMapper } from '../mappers/auth.mapper';

export class AuthRepositoryImpl implements IAuthRepository {
  async signup(params: SignupParams): Promise<UserEntity> {
    const requestDto = AuthMapper.toSignupRequest(params);
    const responseDto = await signupApi(requestDto);
    return AuthMapper.toUserEntity(responseDto);
  }

  async signin(params: SignInParams): Promise<UserEntity> {
    const loginRequestDto = AuthMapper.toSignInRequest(params);
    console.log(loginRequestDto);
    const loginResponseDto = await signinApi(loginRequestDto);
    console.log(loginResponseDto);
    return AuthMapper.toLoginUserEntity(loginResponseDto);

  }
  async getCurrentUser(token: string): Promise<UserEntity> {
  const dto = await getCurrentUserApi();
  return AuthMapper.toCurrentUserEntity(dto, token);
}
}
