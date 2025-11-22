import React, { createContext, useContext, useMemo, useState, useEffect } from 'react';
import { palettes, ThemeKey } from './palettes';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ThemeContextValue = {
  themeKey: ThemeKey;
  setThemeKey: (key: ThemeKey) => void;
  colors: typeof palettes['serenity'];
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeKey, setThemeKey] = useState<ThemeKey>('serenity');

  // Persist theme selection locally
  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem('@humanos:themeKey');
      if (saved && (saved === 'serenity' || saved === 'neoMythic' || saved === 'earthbound')) {
        setThemeKey(saved as ThemeKey);
      }
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem('@humanos:themeKey', themeKey).catch(() => {});
  }, [themeKey]);

  const value = useMemo<ThemeContextValue>(() => ({
    themeKey,
    setThemeKey,
    colors: palettes[themeKey],
  }), [themeKey]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};