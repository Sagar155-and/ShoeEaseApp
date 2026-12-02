import { useShopStore } from '../../../../store/useShopStore';
import { SignInParams } from '../../domain/repositories/auth.repository';
import { useSignInMutation } from '../hooks/useSignInMutation';

export const useSignInViewModel = () => {
    const setUser = useShopStore((state) => state.setUser);

    const { mutate: signin, isPending: isSigningIn,} = useSignInMutation();

    const handleSignIn = (
        params: SignInParams,
        onSuccess: (user: any) => void,
        onError: (error: unknown) => void,
    ) => {
        signin(params, {
            onSuccess: (user) => {
                setUser(user);
                onSuccess(user);
            },
            onError,
        });
    };

    return {
        handleSignIn,
        isSigningIn,
    };
};