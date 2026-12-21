import type { ThemeInput } from "../../theme/resolve.js";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { DewixStyleProps } from "../../styles/styling.types.js";

export type CommandPaletteVariant =
  | "default"
  | "minimal"
  | "bordered"
  | "elevated";

export type CommandPaletteSize = "sm" | "md" | "lg";

export type CommandPaletteStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "borderWidth"
  | "borderStyle"
  | "radius"
  | "padding"
  | "width"
  | "minWidth"
  | "maxWidth"
  | "height"
  | "maxHeight"
  | "fontSize"
  | "fontWeight"
  | "lineHeight"
  | "letterSpacing"
  | "shadow"
  | "opacity"
>;

export interface CommandPaletteActionItem {
  type?: "item";
  id: string;
  label: string;
  description?: string;
  category?: string;
  keywords?: string[];
  icon?: ReactNode;
  shortcut?: ReactNode;
  disabled?: boolean;
  destructive?: boolean;
  variant?: "default" | "danger" | "destructive";
  children?: CommandPaletteItem[];
  onSelect?: (item: CommandPaletteActionItem) => void;
  render?: (state: { active: boolean; query: string }) => ReactNode;
  closeOnSelect?: boolean;
  className?: string;
}

export interface CommandPaletteSeparatorItem {
  id?: string;
  type: "separator";
  className?: string;
}

export type CommandPaletteItem =
  | CommandPaletteActionItem
  | CommandPaletteSeparatorItem;

export interface CommandPaletteProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "color" | "onSelect">,
    CommandPaletteStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Controlled open visibility. */
  open?: boolean;
  /** Uncontrolled initial open visibility. Defaults to `false`. */
  defaultOpen?: boolean;
  /** Callback invoked when open visibility changes. */
  onOpenChange?: (open: boolean) => void;
  /** Data-driven list of commands and separators. */
  items: CommandPaletteItem[];
  /** Controlled search query. */
  query?: string;
  /** Uncontrolled initial search query. */
  defaultQuery?: string;
  /** Callback invoked when search query changes. */
  onQueryChange?: (query: string) => void;
  /** Search input placeholder. Defaults to `"Type a command or search..."`. */
  placeholder?: string;
  /** Global keyboard shortcut to toggle the palette (e.g. `"mod+k"`). Set `false` to disable. Defaults to `"mod+k"`. */
  shortcut?: string | false;
  /** Optional shortcut hint badge rendered in the search bar. */
  shortcutHint?: ReactNode;
  /** Enable fuzzy matching when exact/substring matches are not found. Defaults to `true`. */
  fuzzy?: boolean;
  /** Highlight matching characters/substrings in results. Defaults to `true`. */
  highlightMatches?: boolean;
  /** Maximum number of visible command results. */
  maxResults?: number;
  /** Controlled list of recently used command IDs. */
  recentIds?: string[];
  /** Track recently executed commands automatically when `recentIds` is not controlled. Defaults to `true`. */
  trackRecent?: boolean;
  /** Label for the recent commands section. Defaults to `"Recent"`. */
  recentLabel?: ReactNode;
  /** Maximum number of recent commands shown when query is empty. Defaults to `5`. */
  maxRecent?: number;
  /** Show loading state instead of results. */
  loading?: boolean;
  /** Custom loading state content. */
  loadingContent?: ReactNode;
  /** Custom empty state content when no results match. */
  emptyContent?: ReactNode;
  /** Close palette after executing a leaf command. Defaults to `true`. */
  closeOnSelect?: boolean;
  /** Close palette on Escape key. Defaults to `true`. */
  closeOnEscape?: boolean;
  /** Close palette when clicking the backdrop. Defaults to `true`. */
  closeOnOutsideClick?: boolean;
  /** Visual variant. Defaults to `"default"`. */
  variant?: CommandPaletteVariant;
  /** Size preset. Defaults to `"md"`. */
  size?: CommandPaletteSize;
  /** Custom footer content or `false` to hide the default keyboard hints footer. */
  footer?: ReactNode | false;
  /** Hide scrollbar on the scrollable results listbox while preserving scrollability. Defaults to `false`. */
  hideScrollbar?: boolean;
  /** Custom renderer for command items. */
  renderItem?: (
    item: CommandPaletteActionItem,
    state: { active: boolean; query: string }
  ) => ReactNode;
  /** Global callback invoked when any enabled command is executed. */
  onSelect?: (item: CommandPaletteActionItem) => void;
  /** Custom filter/scoring function. Returning `false` or `<= 0` hides the item; positive number sets rank. */
  filter?: (item: CommandPaletteActionItem, query: string) => boolean | number;
  /** Accessible label for the command palette dialog. */
  ariaLabel?: string;
  /** Class name applied to the backdrop overlay. */
  overlayClassName?: string;
  /** Optional inline style applied to the dialog panel. */
  style?: CSSProperties;
}
