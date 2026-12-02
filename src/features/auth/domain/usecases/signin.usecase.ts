import {IAuthRepository,SignInParams,} from '../repositories/auth.repository';

export class SignInUseCase {
  constructor(private readonly authRepository: IAuthRepository) {}

    async execute(params: SignInParams) {
        return this.authRepository.signin(params);
    }
}