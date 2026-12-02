import { UserEntity } from '../entities/user.entity';
import { IAuthRepository, SignupParams } from '../repositories/auth.repository';

export class SignupUseCase {
  constructor(private readonly authRepository: IAuthRepository) {}

  execute(params: SignupParams): Promise<UserEntity> {
    return this.authRepository.signup(params);
  }
}
