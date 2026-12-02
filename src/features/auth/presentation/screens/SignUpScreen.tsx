import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  TextInput,
  Alert,
  Keyboard,
  Button,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import DateTimePicker from '@react-native-community/datetimepicker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../../navigation/types';
import { useTheme } from '../../../../theme/useTheme';
import { useSignupViewModel } from '../../../../features/auth/presentation/viewmodels/useSignupViewModel';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from '../../../../screens/components/LanguageSwitcher';
import { createSignupSchema } from '../../../../features/auth/validation/signup.schema';

const countryCodes = [
  { name: 'India', code: '+91', flag: '🇮🇳' },
  { name: 'United States', code: '+1', flag: '🇺🇸' },
  { name: 'United Kingdom', code: '+44', flag: '🇬🇧' },
  { name: 'Japan', code: '+81', flag: '🇯🇵' },
  { name: 'Australia', code: '+61', flag: '🇦🇺' },
];

type SignUpScreenProps = NativeStackScreenProps<RootStackParamList, 'SignUp'>;

export default function SignUpScreen({ navigation }: SignUpScreenProps) {
  const { t } = useTranslation(['auth', 'validation', 'common']);
  const { theme, setThemeMode } = useTheme();
  
  const { handleSignup, isSigningUp } = useSignupViewModel();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [gender, setGender] = useState('Male');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(countryCodes[0]);
  const [showDropDownCountry, setShowDropDownCountry] = useState(false);

  const [showDatePicker, setShowDatePicker] = useState(false);

  const fullNameRef = useRef<React.ElementRef<typeof TextInput> | null>(null);
  const emailRef = useRef<React.ElementRef<typeof TextInput> | null>(null);
  const phoneRef = useRef<React.ElementRef<typeof TextInput> | null>(null);
  const passwordRef = useRef<React.ElementRef<typeof TextInput> | null>(null);
  const confirmPasswordRef = useRef<React.ElementRef<typeof TextInput> | null>(null);


  const handleSignUp = () => {
    const schema = createSignupSchema(t);
    const validation = schema.safeParse({
      fullName,
      email,
      phone,
      password,
      confirmPassword,
      acceptedTerms,
    });

    if (!validation.success) {
      const firstError = validation.error.issues[0]?.message ?? t('validation:requiredFieldsMessage');
      Alert.alert(t('validation:validationErrorTitle'), firstError);
      return;
    }

    handleSignup(
      {
        fullName: validation.data.fullName,
        email: validation.data.email.toLowerCase(),
        phone: validation.data.phone,
        countryCode: selectedCountry.code,
        gender,
        dateOfBirth: dateOfBirth || '01/01/2000',
        password: validation.data.password,
      },
      (user) => {
        Alert.alert(
          t('auth:signup.accountCreatedTitle'),
          t('auth:signup.accountCreatedMessage', { name: user.fullName }),
          [
            {
              text: t('auth:signup.continueToLogin'),
              onPress: () => navigation.replace('Login'),
            },
          ],
        );
      },
      (error) => {
        const message =
          (error as { response?: { data?: { message?: string } } })
            ?.response?.data?.message ??
          t('common:somethingWentWrong');

        Alert.alert(t('auth:signup.signUpFailedTitle'), message);
      },
    );
  };


  return (
     <SafeAreaView
    style={[
      styles.container,
      { backgroundColor: theme.colors.background },
    ]}
  >
    <KeyboardAwareScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
      enableOnAndroid
      extraScrollHeight={20}
      enableAutomaticScroll
    >
        
        <View style={styles.header}>
          <Pressable
            onPress={() => {
              if (navigation.canGoBack()) {
                navigation.goBack();
              } else {
                navigation.navigate('Login');
              }
            }}
            hitSlop={10}
          >
            <Ionicons name="arrow-back" size={25} color={theme.colors.text} />
          </Pressable>

          <View style={styles.logoContainer}>
            <Ionicons name="footsteps" size={28} color={theme.colors.primary} />
            <Text style={[styles.logoText, { color: theme.colors.text }]}>
              {t('common:appName')}
            </Text>
          </View>

          <LanguageSwitcher />
        </View>
        {/* <Pressable onPress={toggleTheme} hitSlop={10}>
          <Ionicons
            name={isDarkMode ? 'sunny-outline' : 'moon-outline'}
            size={24}
            color={theme.colors.text}
          />
        </Pressable> */}

        <View style={{ gap: 12 }}>
          <Button
            title="System Default"
            onPress={() => setThemeMode('system')}
          />

          <Button
            title="Light Mode"
            onPress={() => setThemeMode('light')}
          />

          <Button
            title="Dark Mode"
            onPress={() => setThemeMode('dark')}
          />
        </View>

        <View style={styles.intro}>
          <View style={styles.introText}>
            <Text style={[styles.heading, { color: theme.colors.text }]}>
              {t('auth:signup.title')}
            </Text>
            <Text style={[styles.description, { color: theme.colors.secondaryText }]}>
              {t('auth:signup.subtitle')}
            </Text>
          </View>
        </View>

        <View style={styles.form}>
          <View
            style={[
              styles.inputContainer,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Ionicons
              name="person-outline"
              size={23}
              color={theme.colors.text}
            />

            <TextInput
              style={[styles.input, { color: theme.colors.text }]}
              placeholder={t('auth:signup.fullNamePlaceholder')}
              placeholderTextColor={theme.colors.placeholder}
              value={fullName}
              onChangeText={setFullName}
              ref={fullNameRef}
              returnKeyType="next"
              blurOnSubmit={false}
              onSubmitEditing={() => emailRef.current?.focus()}
            />
          </View>

          <View style={[styles.inputContainer,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },]}>
            <Ionicons name="mail-outline" size={23} color={theme.colors.text} />
            <TextInput
              style={[styles.input, { color: theme.colors.text }]}
              placeholder={t('auth:signup.emailPlaceholder')}
              placeholderTextColor={theme.colors.placeholder}
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
              returnKeyType="next"
              ref={emailRef}
              blurOnSubmit={false}
              onSubmitEditing={() => phoneRef.current?.focus()}
            />
          </View>

          <View style={styles.phoneFieldWrapper}>
            <View style={[styles.inputContainer, {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border
            }]}>
              <Pressable
                style={[styles.countrySelector, { borderRightColor: theme.colors.border }]}
                onPress={() => setShowDropDownCountry(!showDropDownCountry)}
              >
                <Text style={[styles.countryText, { color: theme.colors.text }]}>
                  {selectedCountry.flag} {selectedCountry.code}
                </Text>
                <Ionicons name="chevron-down" size={18} color={theme.colors.text} />
              </Pressable>

              <TextInput
                style={[styles.input, { color: theme.colors.text }]}
                placeholder={t('auth:signup.phonePlaceholder')}
                placeholderTextColor={theme.colors.placeholder}
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
                maxLength={10}
                ref={phoneRef}
                returnKeyType="next"
                blurOnSubmit={false}
                onSubmitEditing={() => passwordRef.current?.focus()}
              />
            </View>

            {showDropDownCountry && (
              <View
                style={[
                  styles.dropdownContainer,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                {countryCodes.map((item) => (
                  <Pressable
                    key={item.code}
                    style={[styles.dropdownItem, { borderBottomColor: theme.colors.border }]}
                    onPress={() => {
                      setSelectedCountry(item);
                      setShowDropDownCountry(false);
                    }}
                  >
                    <Text style={[styles.countryText, { color: theme.colors.text }]}>
                      {item.flag} {item.name}
                    </Text>
                    <Text style={[styles.countryText, { color: theme.colors.text }]}>{item.code}</Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          <View style={[styles.inputContainer, {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border
          }]}>
            <Ionicons name="lock-closed-outline" size={23} color={theme.colors.text} />
            <TextInput
              style={[styles.input, { color: theme.colors.text }]}
              placeholder={t('auth:signup.passwordPlaceholder')}
              placeholderTextColor={theme.colors.placeholder}
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              ref={passwordRef}
              returnKeyType="next"
              blurOnSubmit={false}
              onSubmitEditing={() => confirmPasswordRef.current?.focus()}
            />
            <Pressable onPress={() => setShowPassword(!showPassword)} hitSlop={8}>
              <Ionicons
                name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                size={23}
                color={theme.colors.placeholder}
              />
            </Pressable>
          </View>

          <View style={[styles.inputContainer, {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border
          }]}>
            <Ionicons name="lock-closed-outline" size={23} color={theme.colors.text} />
            <TextInput
              style={[styles.input, { color: theme.colors.text }]}
              placeholder={t('auth:signup.confirmPasswordPlaceholder')}
              placeholderTextColor={theme.colors.placeholder}
              secureTextEntry={!showConfirmPassword}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              ref={confirmPasswordRef}
              returnKeyType="done"
              onSubmitEditing={() => Keyboard.dismiss()}
            />
            <Pressable
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              hitSlop={8}
            >
              <Ionicons
                name={showConfirmPassword ? 'eye-outline' : 'eye-off-outline'}
                size={23}
                color={theme.colors.placeholder}
              />
            </Pressable>
          </View>

          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            {t('auth:signup.genderTitle')}
          </Text>

          <View style={styles.genderContainer}>
            {[
              { value: 'Male', label: t('auth:signup.genderMale') },
              { value: 'Female', label: t('auth:signup.genderFemale') },
              { value: 'Other', label: t('auth:signup.genderOther') },
            ].map((item) => (
              <Pressable
                key={item.value}
                style={styles.genderOption}
                onPress={() => setGender(item.value)}
              >
                <View style={[styles.radioOuter, { borderColor: theme.colors.primary }]}>
                  {gender === item.value && (
                    <View style={[styles.radioInner, { backgroundColor: theme.colors.primary }]} />
                  )}
                </View>
                <Text style={[styles.genderText, { color: theme.colors.text }]}>{item.label}</Text>
              </Pressable>
            ))}
          </View>

          <Pressable
            style={[styles.dateContainer, {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border
            }]}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons name="calendar-outline" size={24} color={theme.colors.text} />
            <View style={styles.dateTextContainer}>
              <Text style={[styles.dateTitle, { color: theme.colors.text }]}>
                {t('auth:signup.dateOfBirthTitle')}
              </Text>
              <Text style={[styles.dateValue, { color: theme.colors.placeholder }]}>
                {dateOfBirth || t('auth:signup.selectDate')}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color={theme.colors.placeholder} />
          </Pressable>

          {showDatePicker && (
            <DateTimePicker
              value={new Date(2000, 0, 1)}
              mode="date"
              display="default"
              maximumDate={new Date()}
              onChange={(event, selectedDate) => {
                setShowDatePicker(false);
                if (event.type === 'set' && selectedDate) {
                  setDateOfBirth(selectedDate.toLocaleDateString('en-IN'));
                }
              }}
            />
          )}

          <Pressable
            style={styles.termsContainer}
            onPress={() => setAcceptedTerms(!acceptedTerms)}
          >
            <View
              style={[
                styles.checkbox,
                { borderColor: theme.colors.primary },
                acceptedTerms && { backgroundColor: theme.colors.primary },
              ]}
            >
              {acceptedTerms && (
                <Ionicons name="checkmark" size={19} color="#FFFFFF" />
              )}
            </View>
            <Text style={[styles.termsText, { color: theme.colors.text }]}>
              {t('auth:signup.termsPrefix')}{' '}
              <Text style={[styles.linkText, { color: theme.colors.primary }]}>
                {t('auth:signup.termsLink')}
              </Text>
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.signUpButton,
              {
                backgroundColor: theme.colors.primary,
                shadowColor: theme.colors.primary,
              },
              isSigningUp && { opacity: 0.7 },
            ]}
            onPress={handleSignUp}
            disabled={isSigningUp}
          >
            <Text style={styles.signUpText}>
              {isSigningUp
                ? t('auth:signup.creatingAccountButton')
                : t('auth:signup.signUpButton')}
            </Text>
            {!isSigningUp && <Ionicons name="arrow-forward" size={22} color="#FFFFFF" />}
          </Pressable>
        </View>

        <View style={styles.loginSection}>
          <Text style={[styles.loginText, { color: theme.colors.secondaryText }]}>
            {t('auth:signup.alreadyHaveAccount')}
          </Text>
          <Pressable onPress={() => navigation.navigate('Login')}>
            <Text style={[styles.linkText, { color: theme.colors.primary }]}>
              {' '}
              {t('auth:signup.loginLink')}
            </Text>
          </Pressable>
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoText: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  intro: {
    marginBottom: 15,
    marginTop: 15
  },
  introText: {
    marginBottom: 15,
  },
  heading: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
  },
  form: {
    gap: 14,
  },
  inputContainer: {
    height: 58,
    borderWidth: 1.5,
    borderColor: '#E1E5F2',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 4,
  },
  phoneFieldWrapper: {
    width: '100%',
    position: 'relative',
    zIndex: 10,
  },
  dropdownContainer: {
    position: 'absolute',
    top: 62,
    left: 0,
    width: '80%',
    maxWidth: 260,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E1E5F2',
    borderRadius: 14,
    overflow: 'hidden',
    zIndex: 20,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
  },
  dropdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F8',
  },
  countrySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingRight: 10,
    borderRightWidth: 1,
    borderRightColor: '#E1E5F2',
  },
  countryText: {
    fontSize: 14,
    color: '#102653',
    fontWeight: '600',
  },
  genderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  genderOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#2563EB',
  },
  genderText: {
    fontSize: 15,
    color: '#102653',
  },
  dateContainer: {
    minHeight: 64,
    borderWidth: 1.5,
    borderColor: '#E1E5F2',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 12,
  },
  dateTextContainer: {
    flex: 1,
    gap: 2,
  },
  dateTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#102653',
  },
  dateValue: {
    fontSize: 13,
    color: '#777B98',
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 4,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: '#2563EB',
  },
  termsText: {
    fontSize: 14,
    color: '#102653',
  },
  linkText: {
    color: '#2563EB',
    fontWeight: '600',
  },
  signUpButton: {
    height: 56,
    backgroundColor: '#2563EB',
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
    shadowColor: '#2563EB',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 4,
  },
  signUpText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  loginSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  loginText: {
    fontSize: 15,
    color: '#64748B',
  },
});
