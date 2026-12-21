import type { ThemeInput } from "../../theme/resolve.js";
import type { ChangeEvent, InputHTMLAttributes, ReactNode } from "react";
import type { SelectionControlStyleProps } from "../../styles/styling.types.js";

export type SwitchVariant = "solid" | "outline" | "soft" | "minimal";

export type SwitchSize = "sm" | "md" | "lg";

export type SwitchColorScheme = "primary" | "success" | "danger" | "neutral";

export type SwitchLabelPlacement = "left" | "right" | "top" | "bottom";

export interface SwitchProps
  extends Omit<
      InputHTMLAttributes<HTMLInputElement>,
      "type" | "size" | "onChange" | "children" | "color" | "width" | "height"
    >,
    SelectionControlStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Visual style variant. Defaults to `"solid"`. */
  variant?: SwitchVariant;
  /** Size scale for track, thumb, spacing, and icons. Defaults to `"md"`. */
  size?: SwitchSize;
  /** Semantic color scheme. Defaults to `"primary"`. */
  colorScheme?: SwitchColorScheme;
  /** Position of label and description relative to the switch track. Defaults to `"right"`. */
  labelPlacement?: SwitchLabelPlacement;
  /** Visible label associated with the switch. */
  label?: string;
  /** Supporting description text associated with the switch. */
  description?: string;
  /** Controlled checked state. */
  checked?: boolean;
  /** Uncontrolled initial checked state. */
  defaultChecked?: boolean;
  /** Callback invoked with the next boolean state. */
  onChange?: (checked: boolean, event: ChangeEvent<HTMLInputElement>) => void;
  /** Prevents user changes while keeping the switch focusable. */
  readOnly?: boolean;
  /** Shows a loading indicator, sets `aria-busy`, and blocks interaction. */
  loading?: boolean;
  /** Optional icon rendered inside the thumb when checked. */
  checkedIcon?: ReactNode;
  /** Optional icon rendered inside the thumb when unchecked. */
  uncheckedIcon?: ReactNode;
  /** Optional class name applied to the outer wrapper. */
  wrapperClassName?: string;
}
