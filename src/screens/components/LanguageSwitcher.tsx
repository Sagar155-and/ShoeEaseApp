import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { LANGUAGE_OPTIONS } from '../../core/localization/localization.constants';
import { changeAppLanguage } from '../../core/localization/i18n';
import { useTheme } from '../../theme/useTheme';

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const { theme } = useTheme();
  const currentLang = i18n.language;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
      ]}
    >
      {LANGUAGE_OPTIONS.map((option) => {
        const isActive = currentLang === option.code;
        return (
          <Pressable
            key={option.code}
            onPress={() => changeAppLanguage(option.code)}
            style={[
              styles.option,
              isActive && { backgroundColor: theme.colors.primary },
            ]}
          >
            <Text
              style={[
                styles.label,
                { color: isActive ? '#FFFFFF' : theme.colors.text },
              ]}
            >
              {option.code === 'en' ? 'EN' : option.nativeLabel}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 20,
    borderWidth: 1,
    padding: 3,
    gap: 4,
  },
  option: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
});
