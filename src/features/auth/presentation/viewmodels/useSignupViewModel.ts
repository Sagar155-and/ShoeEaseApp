import { useShopStore } from '../../../../store/useShopStore';
import { useSignupMutation } from '../hooks/useSignupMutation';
import type { SignupParams } from '../../domain/repositories/auth.repository';

export const useSignupViewModel = () => {
  const { setUser } = useShopStore();

  const { mutate: signup, isPending: isSigningUp,} = useSignupMutation();

  const handleSignup = (
    params: SignupParams,
    onSuccess: (user: any) => void,
    onError: (error: unknown) => void,
  ) => {
    signup(params, {
      onSuccess: (user) => {
        setUser({
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          countryCode: user.countryCode,
          gender: user.gender,
          dateOfBirth: user.dateOfBirth,
        });

        onSuccess(user);
      },
      onError,
    });
  };

  return {
    handleSignup,
    isSigningUp,
  };
};