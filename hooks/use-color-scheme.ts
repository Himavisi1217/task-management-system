import { useColorScheme as useNativeColorScheme } from 'react-native';

// Force light theme for the application
export function useColorScheme(): 'light' | 'dark' {
  return 'light';
}
