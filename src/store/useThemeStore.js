import { create } from "zustand";
import { Appearance } from "react-native";

export const useThemeStore = create((set) => ({
  isDark: Appearance.getColorScheme() === "dark",
  mode: "system", // "light" | "dark" | "system"
  setMode: (mode) =>
    set(() => ({
      mode,
      isDark: mode === "system" ? Appearance.getColorScheme() === "dark" : mode === "dark",
    })),
}));
