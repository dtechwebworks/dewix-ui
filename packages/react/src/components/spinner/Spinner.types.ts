import type { ThemeInput } from "../../theme/resolve.js";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { ProgressStyleProps } from "../../styles/styling.types.js";

export type SpinnerVariant =
  | "circular"
  | "dots"
  | "bars"
  | "ring"
  | "dual-ring"
  | "pulse"
  | "orbit";

export type SpinnerSize = "xs" | "sm" | "md" | "lg" | "xl";

export type SpinnerLabelPosition = "top" | "bottom" | "left" | "right";

export interface SpinnerProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "color">,
    ProgressStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Spinner animation variant. Defaults to `"circular"`. */
  variant?: SpinnerVariant;
  /** Size preset (`xs | sm | md | lg | xl`) or custom CSS/numeric dimension. Defaults to `"md"`. */
  size?: SpinnerSize | number | string;
  /** Stroke thickness in pixels for ring/circular/orbit variants. */
  thickness?: number;
  /** Animation cycle duration (number in ms or CSS time string). Defaults to `"0.75s"`. */
  speed?: string | number;
  /** Diameter in pixels for dots in `dots` or `orbit` variants. */
  dotSize?: number;
  /** Gap between elements in `dots` or `bars` variants. */
  gap?: CSSProperties["gap"];
  /** Track color for `circular` and `ring` variants. */
  trackColor?: string;
  /** Optional visible/accessible label. */
  label?: ReactNode;
  /** Position of `label` relative to the spinner indicator. Defaults to `"bottom"`. */
  labelPosition?: SpinnerLabelPosition;
  /** Spacing between the spinner indicator and `label`. Defaults to `8`. */
  labelGap?: CSSProperties["gap"];
}

export interface SpinnerOverlayProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "color">,
    ProgressStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Whether the overlay is visible. Defaults to `true`. */
  open?: boolean;
  /** Custom spinner or loading content (defaults to `<Spinner />`). */
  children?: ReactNode;
  /** Convenient label passed to default `<Spinner />` when `children` is omitted. */
  label?: ReactNode;
  /** Positioning mode inside its parent (`absolute`) or viewport (`fixed`). Defaults to `"absolute"`. */
  position?: "absolute" | "fixed";
  /** Renders a backdrop behind the spinner. Defaults to `true`. */
  backdrop?: boolean;
  /** Custom backdrop color. */
  backdropColor?: string;
  /** Custom backdrop opacity (`0` to `1`). */
  backdropOpacity?: number;
  /** Applies subtle backdrop blur when `true`. Defaults to `false`. */
  blur?: boolean;
  /** Cross-axis alignment inside overlay. Defaults to `"center"`. */
  align?: CSSProperties["alignItems"];
  /** Main-axis alignment inside overlay. Defaults to `"center"`. */
  justify?: CSSProperties["justifyContent"];
  /** Custom CSS z-index. */
  zIndex?: number;
}
