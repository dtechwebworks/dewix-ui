import type { ThemeInput } from "../../theme/resolve.js";
import type { TextareaHTMLAttributes } from "react";
import type { FieldStyleProps } from "../../styles/styling.types.js";

export type TextareaSize = "sm" | "md" | "lg";

export type TextareaResize = "none" | "vertical" | "horizontal" | "both";

export interface TextareaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "size" | "color">,
    FieldStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Visible label associated with the textarea element. */
  label?: string;
  /** Helper text displayed below the textarea when valid. */
  helperText?: string;
  /** External error message; sets `aria-invalid` and invalid border styling. */
  error?: string;
  /** Size scale matching Input and Select (`sm`, `md`, `lg`). Defaults to `"md"`. */
  size?: TextareaSize;
  /** CSS resize behavior. Defaults to `"vertical"`. */
  resize?: TextareaResize;
  /** Stretches the field and textarea to fill its container width. */
  fullWidth?: boolean;
  /** Displays a live character counter (e.g. `12 / 200` when `maxLength` is set). */
  showCount?: boolean;
  /** Optional class name applied to the outer field wrapper. */
  wrapperClassName?: string;
}
