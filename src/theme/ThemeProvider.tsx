
import React, { useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import { ThemeContext, ThemeMode } from './ThemeContext';
import { lightTheme, darkTheme } from './colors';
import { storage } from '../core/storage/async_storage';

type ThemeProviderProps = {
  children: React.ReactNode;
};

export default function ThemeProvider({ children }: ThemeProviderProps) {
  const systemTheme = useColorScheme();

  const [themeMode, setThemeMode] = useState<ThemeMode>('system');
  const [isThemeLoaded, setIsThemeLoaded] = useState(false);

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await storage.get('app_theme');

        if (
          savedTheme === 'system' ||
          savedTheme === 'light' ||
          savedTheme === 'dark'
        ) {
          setThemeMode(savedTheme);
        }
      } catch (error) {
        console.error('Failed to load theme:', error);
      } finally {
        setIsThemeLoaded(true);
      }
    };

    loadTheme();
  }, []);

  const isDarkMode = themeMode === 'system'
      ? systemTheme === 'dark'
      : themeMode === 'dark';

  const theme = isDarkMode ? darkTheme : lightTheme;

  const changeTheme = async (mode: ThemeMode) => {
    setThemeMode(mode);

    try {
      await storage.set('app_theme', mode);
    } catch (error) {
      console.error('Failed to save theme:', error);
    }
  };

  if (!isThemeLoaded) {
    return null;
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        themeMode,
        isDarkMode,
        setThemeMode: changeTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}
