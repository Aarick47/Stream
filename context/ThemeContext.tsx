import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const THEME_KEY = '@app_theme_mode';

type ThemeMode = 'light' | 'dark';

interface ThemeContextType {
  mode: ThemeMode;
  isDark: boolean;
  toggleTheme: () => void;
  colors: any;
}

const DarkColors = {
  primary: '#22C55E', // Vibrant Green
  secondary: '#6366F1',
  background: '#0B0F1A',
  backgroundEnd: '#121826',
  text: '#FFFFFF',
  textSecondary: '#9CA3AF',
  glass: 'rgba(255, 255, 255, 0.08)',
  glassBorder: 'rgba(255, 255, 255, 0.12)',
  cardShadow: 'rgba(0, 0, 0, 0.5)',
  accentGlow: 'rgba(34, 197, 94, 0.2)',
  inputBackground: 'rgba(255, 255, 255, 0.05)',
};

const LightColors = {
  primary: '#16A34A', // Slightly deeper green for light mode
  secondary: '#4F46E5',
  background: '#F8FAFC',
  backgroundEnd: '#F1F5F9',
  text: '#0F172A',
  textSecondary: '#64748B',
  glass: 'rgba(15, 23, 42, 0.05)',
  glassBorder: 'rgba(15, 23, 42, 0.1)',
  cardShadow: 'rgba(0, 0, 0, 0.1)',
  accentGlow: 'rgba(22, 163, 74, 0.1)',
  inputBackground: 'rgba(15, 23, 42, 0.03)',
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>('dark');

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    const stored = await AsyncStorage.getItem(THEME_KEY);
    if (stored) {
      setMode(stored as ThemeMode);
    } else if (systemScheme) {
      setMode(systemScheme);
    }
  };

  const toggleTheme = async () => {
    const newMode = mode === 'dark' ? 'light' : 'dark';
    setMode(newMode);
    await AsyncStorage.setItem(THEME_KEY, newMode);
  };

  const colors = mode === 'dark' ? DarkColors : LightColors;
  const isDark = mode === 'dark';

  return (
    <ThemeContext.Provider value={{ mode, isDark, toggleTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
