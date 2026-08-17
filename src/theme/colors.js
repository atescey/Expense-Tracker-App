// Stitch tasarım promptuyla birebir uyumlu renk paleti

export const lightColors = {
  background: "#F7F8FA",
  surface: "#FFFFFF",
  surfaceElevated: "#FFFFFF",
  textPrimary: "#0F1115",
  textSecondary: "#6B7280",
  border: "#E5E7EB",

  primary: "#5B6EE1", // indigo - ana marka rengi
  income: "#00C896", // emerald green
  expense: "#FF5A5F", // coral red

  card: "#FFFFFF",
  shadow: "rgba(15, 17, 21, 0.08)",
};

export const darkColors = {
  background: "#0F1115",
  surface: "#181B21",
  surfaceElevated: "#20242C",
  textPrimary: "#F7F8FA",
  textSecondary: "#9AA1AC",
  border: "#2A2E37",

  primary: "#5B6EE1",
  income: "#00C896",
  expense: "#FF5A5F",

  card: "#181B21",
  shadow: "rgba(0, 0, 0, 0.4)",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  full: 999,
};

export const typography = {
  fontFamily: "Manrope", // veya Inter - assets/fonts içine eklenmeli
  amountBold: {
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
};
