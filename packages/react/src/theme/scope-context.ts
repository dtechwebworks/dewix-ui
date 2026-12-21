import { createContext, useContext, type CSSProperties } from "react";

export interface DewixScopeValue {
  /** Theme name, e.g. `dark`. */
  name: string;
  /** Theme mode, `light` | `dark`. */
  mode: string;
  /** The `--dewix-*` CSS custom properties of the active scope. */
  cssVars: CSSProperties;
}

/**
 * Provided by `DewixThemeScope`. Portaled UI (menus, dialogs, tooltips…) renders under
 * `document.body`, outside the scope element, so it reads this to re-apply the theme.
 */
export const DewixScopeContext = createContext<DewixScopeValue | null>(null);

export function useDewixScope(): DewixScopeValue | null {
  return useContext(DewixScopeContext);
}
