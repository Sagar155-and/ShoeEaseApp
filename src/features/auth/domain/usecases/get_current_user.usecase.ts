import { UserEntity } from '../entities/user.entity';
import { IAuthRepository } from '../repositories/auth.repository';

export class GetCurrentUserUseCase {
  constructor(
    private readonly authRepository: IAuthRepository,
  ) {}

  async execute(token: string): Promise<UserEntity> {
    return this.authRepository.getCurrentUser(token);
  }
}