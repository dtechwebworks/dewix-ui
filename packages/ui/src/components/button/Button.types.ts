import type { ThemeInput } from "../../theme/resolve.js";
import type { ButtonHTMLAttributes } from "react";
import type { ButtonStyleProps } from "../../styles/styling.types.js";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color">,
    ButtonStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Visual style variant of the button. Defaults to `"primary"`. */
  variant?: ButtonVariant;
  /** Size scale of the button. Defaults to `"md"`. */
  size?: ButtonSize;
  /** Shows a loading indicator, sets `aria-busy` & `aria-disabled`, and blocks activation while remaining focusable. */
  loading?: boolean;
  /** Stretches the button to fill its container width. */
  fullWidth?: boolean;
}
