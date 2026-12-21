import {
  forwardRef,
  type ComponentType,
  type CSSProperties,
  type ForwardedRef
} from "react";
import { DewixThemeScope } from "./DewixThemeScope.js";
import type { ThemeInput } from "./resolve.js";

/** Adds the shared `theme` prop to a component's props. */
export interface ThemeProp {
  /**
   * Theme for this component and anything it renders in a portal (menus, dialogs,
   * tooltips…). Accepts a theme object, a registered name (`"light"`, `"dark"`,
   * `"dewix"`, or one from `registerTheme`), or `"system"`. Omit to inherit the nearest
   * `DewixThemeScope` / page theme.
   */
  theme?: ThemeInput;
}

const WRAPPER_STYLE: CSSProperties = { display: "contents" };
const REACT_KEYS = new Set(["$$typeof", "render", "displayName", "defaultProps", "propTypes", "type", "compare"]);

/**
 * Gives a component the shared `theme` prop. With no `theme`, renders the component
 * unchanged (no wrapper element). With `theme`, renders it inside a layout-neutral
 * (`display: contents`) `DewixThemeScope`.
 */
export function withTheme<T extends ComponentType<any>>(
  Component: T,
  displayName?: string
): T {
  const Themed = forwardRef<unknown, Record<string, unknown> & ThemeProp>(
    function Themed({ theme, ...props }, ref: ForwardedRef<unknown>) {
      const Inner = Component as ComponentType<any>;
      const element = <Inner {...props} ref={ref} />;
      if (theme === undefined) {
        return element;
      }
      return (
        <DewixThemeScope theme={theme as ThemeInput} style={WRAPPER_STYLE}>
          {element}
        </DewixThemeScope>
      );
    }
  );

  Themed.displayName =
    displayName ?? (Component as { displayName?: string }).displayName ?? Component.name ?? "Component";

  for (const key of Object.keys(Component)) {
    if (!REACT_KEYS.has(key)) {
      (Themed as unknown as Record<string, unknown>)[key] = (Component as unknown as Record<string, unknown>)[key];
    }
  }

  return Themed as unknown as T;
}
