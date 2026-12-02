import { SignupUseCase } from '../features/auth/domain/usecases/signup.usecase';
import { AuthRepositoryImpl } from '../features/auth/data/repositories/auth.repository.impl';
import { SignInUseCase } from '../features/auth/domain/usecases/signin.usecase';

export const signupUseCase = new SignupUseCase(new AuthRepositoryImpl());

const authRepository = new AuthRepositoryImpl();
export const signInUseCase = new SignInUseCase(authRepository);
