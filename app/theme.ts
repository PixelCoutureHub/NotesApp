import { DefaultTheme, DarkTheme } from 'react-native-paper';
import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';

export const LightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#6366F1',
    background: '#F8FAFC',
    surface: 'rgba(255,255,255,0.6)',
    onSurface: '#1E293B',
    text: '#1E293B',
  },
};

export const DarkAppTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#8B5CF6',
    background: '#0F172A',
    surface: 'rgba(255,255,255,0.1)',
    onSurface: '#F1F5F9',
    text: '#F1F5F9',
  },
};
