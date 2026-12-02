import { UserEntity } from '../entities/user.entity';

export interface SignupParams {
  fullName: string;
  email: string;
  phone: string;
  countryCode: string;
  gender: string;
  dateOfBirth: string;
  password: string;
}

export interface SignInParams {
  email: string;
  password: string;
}

export interface IAuthRepository {
  signup(params: SignupParams): Promise<UserEntity>;
  signin(params: SignInParams): Promise<UserEntity>;
  getCurrentUser(token: string): Promise<UserEntity>;
}