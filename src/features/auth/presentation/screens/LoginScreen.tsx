import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppTextField from '../../../../screens/components/AppTextField';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../../navigation/types';
import { useSignInViewModel } from '../../../../features/auth/presentation/viewmodels/useSignInViewModel';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from '../../../../screens/components/LanguageSwitcher';
import { createLoginSchema } from '../../../../features/auth/validation/login.schema';

type LoginScreenProps = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const { t } = useTranslation(['auth', 'validation', 'common']);
  const { handleSignIn, isSigningIn } = useSignInViewModel();

  const [email, setEmail] = useState('sagar@gmail.com');
  const [password, setPassword] = useState('Sagar@155');

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = () => {
    const isValid = validateForm();

    if (!isValid) {
      return;
    }

    handleSignIn(
      {
        email: email.trim().toLowerCase(),
        password,
      },
      (user) => {
        navigation.replace('MainTabs', {
          userName: user.fullName,
        });
      },
      (error) => {
        const message =
          error instanceof Error
            ? error.message
            : t('common:somethingWentWrong');

        Alert.alert(t('auth:login.loginFailedTitle'), message);
      },
    );
  };

  function validateForm(): boolean {
    const schema = createLoginSchema(t);
    const result = schema.safeParse({ email, password });

    if (result.success) {
      setEmailError('');
      setPasswordError('');
      return true;
    }

    const fieldErrors = result.error.flatten().fieldErrors;
    setEmailError(fieldErrors.email?.[0] ?? '');
    setPasswordError(fieldErrors.password?.[0] ?? '');
    return false;
  }

  function handleEmailChange(value: string) {
    setEmail(value);
    if (emailError) {
      setEmailError('');
    }
  }

  function handlePasswordChange(value: string) {
    setPassword(value);
    if (passwordError) {
      setPasswordError('');
    }
  }

  function handleEmailBlur() {
    const result = createLoginSchema(t).shape.email.safeParse(email);
    setEmailError(result.success ? '' : (result.error.issues[0]?.message ?? ''));
  }

  function handlePasswordBlur() {
    const result = createLoginSchema(t).shape.password.safeParse(password);
    setPasswordError(result.success ? '' : (result.error.issues[0]?.message ?? ''));
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAwareScrollView
        contentContainerStyle={styles.container}
        enableOnAndroid
        extraScrollHeight={20}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.languageRow}>
          <LanguageSwitcher />
        </View>

        <View style={styles.brandContainer}>
          <View style={styles.iconCircle}>
            <Ionicons name="footsteps" size={36} color="#2563EB" />
          </View>
          <Text style={styles.brandTitle}>{t('common:appName')}</Text>
        </View>

        <Text style={styles.heading}>{t('auth:login.title')}</Text>
        <Text style={styles.subtitle}>{t('auth:login.subtitle')}</Text>

        <AppTextField
          label = {t('auth:login.emailLabel')}
          placeholder={t('auth:login.emailPlaceholder')}
          value={email}
          onChangeText={handleEmailChange}
          onBlur={handleEmailBlur}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          returnKeyType="next"
          error={emailError}
        />

        <AppTextField
          label={t('auth:login.passwordLabel')}
          placeholder={t('auth:login.passwordPlaceholder')}
          value={password}
          onChangeText={handlePasswordChange}
          onBlur={handlePasswordBlur}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="current-password"
          returnKeyType="done"
          error={passwordError}
          rightAccessory={
            <Pressable
              onPress={() => setShowPassword((prev) => !prev)}
              hitSlop={8}
            >
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={22}
                color="#64748B"
              />
            </Pressable>
          }
        />

        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && styles.pressedButton,
            isSigningIn && { opacity: 0.6 },
          ]}
          onPress={handleLogin}
          disabled={isSigningIn}
        >
          <Text style={styles.buttonText}>
            {isSigningIn
              ? t('auth:login.signingInButton')
              : t('auth:login.signInButton')}
          </Text>

          {!isSigningIn && (
            <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
          )}
        </Pressable>
        <View style={styles.footerContainer}>
          <Text style={styles.footerText}>{t('auth:login.noAccount')}</Text>
          <Pressable onPress={() => navigation.navigate('SignUp')} hitSlop={8}>
            <Text style={styles.signUpLink}> {t('auth:login.createAccount')}</Text>
          </Pressable>
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  container: {
    flexGrow: 1,
    padding: 28,
    justifyContent: 'center',
  },
  languageRow: {
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  brandContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  brandTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#102653',
  },
  heading: {
    fontSize: 26,
    textAlign: 'center',
    fontWeight: 'bold',
    color: '#1E293B',
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    marginTop: 6,
    color: '#64748B',
    marginBottom: 32,
  },
  button: {
    backgroundColor: '#2563EB',
    paddingVertical: 15,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
    shadowColor: '#2563EB',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 3,
  },
  pressedButton: {
    opacity: 0.75,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  footerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 28,
  },
  footerText: {
    fontSize: 15,
    color: '#64748B',
  },
  signUpLink: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2563EB',
  },
});
