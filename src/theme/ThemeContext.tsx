// import { createContext } from 'react';
// import { lightTheme } from './colors';

// type ThemeContextType = {
//   theme: typeof lightTheme;
//   isDarkMode: boolean;
//   toggleTheme: () => void;
// };

// export const ThemeContext = createContext<ThemeContextType | null>(null);


import { createContext } from 'react';
import { lightTheme } from './colors';

export type ThemeMode = 'system' | 'light' | 'dark';

type ThemeContextType = {
  theme: typeof lightTheme;
  themeMode: ThemeMode;
  isDarkMode: boolean;
  setThemeMode: (mode: ThemeMode) => void;
};

export const ThemeContext = createContext<ThemeContextType | null>(null);