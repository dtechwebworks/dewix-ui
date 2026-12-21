import type { ThemeInput } from "../../theme/resolve.js";
import type {
  ButtonHTMLAttributes,
  CSSProperties,
  HTMLAttributes,
  ReactNode
} from "react";
import type { DisclosureStyleProps } from "../../styles/styling.types.js";

export type AccordionType = "single" | "multiple";

export type AccordionVariant =
  | "default"
  | "bordered"
  | "separated"
  | "contained"
  | "ghost";

export type AccordionSize = "sm" | "md" | "lg";

export type AccordionRadius = "none" | "sm" | "md" | "lg";

export interface AccordionItemConfig {
  /** Unique identifier for the accordion item. */
  value: string;
  /** Trigger title content. */
  title: ReactNode;
  /** Expandable panel content. */
  content: ReactNode;
  /** Optional secondary metadata shown below or beside the title. */
  subtitle?: ReactNode;
  /** Optional leading icon in the trigger. */
  startIcon?: ReactNode;
  /** Optional trailing icon before the expand indicator. */
  endIcon?: ReactNode;
  /** Optional custom expand/collapse indicator for this item. */
  indicator?: ReactNode;
  /** Optional badge or count indicator. */
  badge?: ReactNode;
  /** Disables this item. */
  disabled?: boolean;
  /** Class name applied to the item container. */
  className?: string;
  /** Class name applied to the item trigger. */
  triggerClassName?: string;
  /** Class name applied to the item content. */
  contentClassName?: string;
}

export interface AccordionBaseProps extends DisclosureStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Declarative items array for the simple API. */
  items?: AccordionItemConfig[];
  /** Compound children (`Accordion.Item`). */
  children?: ReactNode;
  /** Visual variant. Defaults to `"default"`. */
  variant?: AccordionVariant;
  /** Size preset. Defaults to `"md"`. */
  size?: AccordionSize;
  /** Border radius preset or custom CSS border-radius value. Defaults to `"md"`. */
  radius?: AccordionRadius | CSSProperties["borderRadius"];
  /** Disables all accordion items. Defaults to `false`. */
  disabled?: boolean;
  /** Expand/collapse transition duration in milliseconds. Defaults to `200`. */
  duration?: number;
  /** Mounts content lazily on first expand when `true`. Defaults to `false`. */
  lazyMount?: boolean;
  /** Keeps collapsed content mounted in the DOM when `true`. Defaults to `true`. */
  keepMounted?: boolean;
  /** Optional custom expand/collapse indicator for all items. */
  indicator?: ReactNode;
  /** Class name applied to the root Accordion container. */
  className?: string;
  /** Inline style applied to the root Accordion container. */
  style?: CSSProperties;
  /** Optional base ID for ARIA trigger/region relationships. */
  id?: string;
}

export interface AccordionSingleProps extends AccordionBaseProps {
  /** Expansion mode. Defaults to `"single"`. */
  type?: "single";
  /** Controlled expanded item value. */
  value?: string;
  /** Uncontrolled initial expanded item value. */
  defaultValue?: string;
  /** Callback invoked when expanded item changes. */
  onValueChange?: (value: string) => void;
  /** Allows collapsing the currently expanded item in single mode. Defaults to `true`. */
  collapsible?: boolean;
}

export interface AccordionMultipleProps extends AccordionBaseProps {
  /** Multiple expansion mode. */
  type: "multiple";
  /** Controlled expanded item values. */
  value?: string[];
  /** Uncontrolled initial expanded item values. */
  defaultValue?: string[];
  /** Callback invoked when expanded items change. */
  onValueChange?: (value: string[]) => void;
  /** Ignored in multiple mode. */
  collapsible?: boolean;
}

export type AccordionProps = AccordionSingleProps | AccordionMultipleProps;

export interface AccordionItemProps extends HTMLAttributes<HTMLDivElement> {
  /** Unique identifier for this accordion item. */
  value: string;
  /** Disables this item. */
  disabled?: boolean;
  children: ReactNode;
}

export interface AccordionTriggerProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
  /** Optional leading icon. */
  startIcon?: ReactNode;
  /** Optional trailing icon before the expand indicator. */
  endIcon?: ReactNode;
  /** Custom expand/collapse indicator. */
  indicator?: ReactNode;
  /** Hides the expand/collapse indicator when `true`. */
  hideIndicator?: boolean;
  /** Optional badge or count indicator. */
  badge?: ReactNode;
  /** Optional secondary metadata. */
  subtitle?: ReactNode;
  /** Semantic heading level wrapping the trigger button. Defaults to `"h3"`. */
  headingLevel?: "h2" | "h3" | "h4" | "h5" | "h6";
}

export interface AccordionContentProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  /** Override root `keepMounted` for this item. */
  keepMounted?: boolean;
  /** Override root `lazyMount` for this item. */
  lazyMount?: boolean;
}
