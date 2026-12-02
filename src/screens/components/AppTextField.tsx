
import {
  View,
  Text,
  TextInput,
  StyleSheet,
} from 'react-native';

import type { TextInputProps } from 'react-native';
import type { ReactNode } from 'react';

type AppTextFieldProps = TextInputProps & {
  label?: string;
  error?: string;
  rightAccessory?: ReactNode;
  placeholder?:string
};

export default function AppTextField({
  label,
  error,
  rightAccessory,
  style,
  ...rest
}: AppTextFieldProps) {
  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}

      <View
        style={[
          styles.inputContainer,
          error ? styles.inputError : null,
        ]}
      >
        <TextInput
          style={[styles.input, style]}
          placeholderTextColor="#999999"
          {...rest}
            blurOnSubmit={false}
        />

        {rightAccessory}
      </View>

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 12,
    paddingHorizontal: 14,
  },

  inputError: {
    borderColor: '#DC2626',
  },

  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 14,
    color: '#222222',
  },

  errorText: {
    color: '#DC2626',
    fontSize: 12,
    marginTop: 6,
  },
});
