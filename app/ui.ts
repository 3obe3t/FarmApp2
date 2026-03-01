import { Platform } from "react-native";

export const COLORS = {
  // Luxury light base
  bg: "#F7F5F0",          // warm off-white
  surface: "#FFFFFF",
  card: "#FFFFFF",
  border: "#E7E2D8",

  text: "#121512",        // near-black
  muted: "#5B645D",

  // Agricultural accent (subtle, not neon)
  accent: "#2F6B4F",      // deep green
  accentSoft: "#E6F0EA",  // soft green wash
  accent2: "#1F4A36",

  danger: "#B54747",
};

export const SPACING = {
  screenPad: 20,
  gap: 14,
  cardPad: 14,
  radius: 18,
  radiusSm: 14,
};

export const SHADOW = Platform.select({
  ios: {
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
  },
  android: { elevation: 2 },
  default: {},
});
