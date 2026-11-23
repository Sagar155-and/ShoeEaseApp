
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useState } from 'react';

import { Ionicons } from '@expo/vector-icons';
import AppTextField from './components/AppTextField';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';

type LoginScreenProps = NativeStackScreenProps<  // Provides the navigation and route prop types for a native stack screen
  RootStackParamList,
  'Login'
>;

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const [showPassword, setShowPassword] = useState(false);

  function handleLogin() {
    const isValid = validateForm();

    if (!isValid) {
      return;
    }
    console.log('Login Successful');
    console.log('Email:', email);
    navigation.replace('MainTabs',{userName : "Sagar"})
  }

  function validateForm(): boolean {
    let isValid = true;
    setEmailError('');
    setPasswordError('');

    if (!email.trim()) {
      setEmailError('Email is required');
      isValid = false;
    } else if (!email.includes('@')) {
      setEmailError('Enter a valid email');
      isValid = false;
    }

    if (!password.trim()) {
      setPasswordError('Password is required');
      isValid = false;
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      isValid = false;
    }

    return isValid;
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
    if (!email.trim()) {
      setEmailError('Email is required');
    } else if (!email.includes('@')) {
      setEmailError('Enter a valid email');
    } else {
      setEmailError('');
    }
  }

  function handlePasswordBlur() {
    if (!password.trim()) {
      setPasswordError('Password is required');
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
    } else {
      setPasswordError('');
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Welcome Back!</Text>

      <Text style={styles.subtitle}>
        Sign in to continue Shopping
      </Text>

      <AppTextField
        label="Email address"
        placeholder="Enter your email"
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
        label="Password"
        placeholder="Enter your password"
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
            onPress={() => setShowPassword(previous => !previous)}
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
        ]}
        onPress={handleLogin}
      >
        <Text style={styles.buttonText}>Sign In</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 40,
    justifyContent: 'center',
  },

  heading: {
    fontSize: 24,
    textAlign: 'center',
    fontWeight: 'bold',
  },

  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 10,
    color: '#666666',
    marginBottom: 40,
  },

  button: {
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },

  pressedButton: {
    opacity: 0.7,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
