import type { ThemeShadows } from "../types/index.js";

export const lightShadows: ThemeShadows = {
  none: { offsetX: 0, offsetY: 0, blurRadius: 0, spreadRadius: 0, color: "#000000", opacity: 0 },
  sm: { offsetX: 0, offsetY: 1, blurRadius: 2, spreadRadius: 0, color: "#000000", opacity: 0.05 },
  md: { offsetX: 0, offsetY: 4, blurRadius: 6, spreadRadius: -1, color: "#000000", opacity: 0.1 },
  lg: { offsetX: 0, offsetY: 10, blurRadius: 15, spreadRadius: -3, color: "#000000", opacity: 0.1 }
};

export const darkShadows: ThemeShadows = {
  none: { offsetX: 0, offsetY: 0, blurRadius: 0, spreadRadius: 0, color: "#000000", opacity: 0 },
  sm: { offsetX: 0, offsetY: 1, blurRadius: 2, spreadRadius: 0, color: "#000000", opacity: 0.25 },
  md: { offsetX: 0, offsetY: 4, blurRadius: 6, spreadRadius: -1, color: "#000000", opacity: 0.35 },
  lg: { offsetX: 0, offsetY: 10, blurRadius: 15, spreadRadius: -3, color: "#000000", opacity: 0.45 }
};
