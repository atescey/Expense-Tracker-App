import { useThemeStore } from '../store/useThemeStore';
import { lightColors, darkColors } from './colors';

export function useColors() {
  const isDark = useThemeStore((state) => state.isDark);
  return isDark ? darkColors : lightColors;
}

export default useColors;
