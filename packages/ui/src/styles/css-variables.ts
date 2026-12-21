import { dewixTheme, type Theme, type ThemeShadow } from "@dewix/theme";
import type { ThemeDefinition } from "dewixjs";
import type { ThemeSnapshot } from "react-dewix";

export type DewixThemeSource = Theme | ThemeDefinition | ThemeSnapshot;

function isPlatformTheme(source: DewixThemeSource): source is Theme {
  return "radius" in source && "breakpoints" in source && "zIndex" in source;
}

function formatShadowCss(shadow: ThemeShadow): string {
  if (
    shadow.opacity <= 0 ||
    (shadow.blurRadius === 0 && shadow.offsetX === 0 && shadow.offsetY === 0)
  ) {
    return "none";
  }
  return `${shadow.offsetX}px ${shadow.offsetY}px ${shadow.blurRadius}px ${shadow.spreadRadius}px rgba(0, 0, 0, ${shadow.opacity})`;
}

/**
 * Variables components rely on that are derived from the base palette. They are emitted
 * for every theme so hover surfaces, `danger` text and extra shadow steps always follow
 * the active theme (including dark) instead of falling back to light-only defaults.
 * `color-mix` resolves on the same element that defines `--dewix-color-text`/`-surface`.
 */
const DERIVED_VARIABLES: Record<string, string> = {
  "--dewix-color-danger": "var(--dewix-color-error)",
  "--dewix-color-surface-hover":
    "color-mix(in srgb, var(--dewix-color-text) 8%, var(--dewix-color-surface))",
  "--dewix-shadow-xs": "0px 1px 2px 0px rgba(0, 0, 0, 0.05)",
  "--dewix-shadow-xl": "0px 20px 25px -5px rgba(0, 0, 0, 0.25)"
};

/**
 * Generates semantic `--dewix-*` CSS custom properties from a `@dewix/theme` `Theme`,
 * a `dewixjs` `ThemeDefinition`, or a `react-dewix` `ThemeSnapshot`.
 */
export function themeToCssVariables(
  source: DewixThemeSource
): Record<string, string> {
  if (isPlatformTheme(source)) {
    return {
      ...DERIVED_VARIABLES,
      "--dewix-color-primary": source.colors.primary,
      "--dewix-color-primary-foreground": source.colors.primaryForeground,
      "--dewix-color-secondary": source.colors.secondary,
      "--dewix-color-secondary-foreground": source.colors.secondaryForeground,
      "--dewix-color-accent": source.colors.accent,
      "--dewix-color-accent-foreground": source.colors.accentForeground,
      "--dewix-color-background": source.colors.background,
      "--dewix-color-surface": source.colors.surface,
      "--dewix-color-text": source.colors.text,
      "--dewix-color-text-muted": source.colors.textMuted,
      "--dewix-color-border": source.colors.border,
      "--dewix-color-error": source.colors.error,
      "--dewix-color-danger-foreground": "#ffffff",
      "--dewix-color-warning": source.colors.warning,
      "--dewix-color-success": source.colors.success,
      "--dewix-color-info": source.colors.info,
      "--dewix-font-sans": source.typography.fontFamily.sans,
      "--dewix-font-mono": source.typography.fontFamily.mono,
      "--dewix-font-size-xs": `${source.typography.fontSize.xs}px`,
      "--dewix-font-size-sm": `${source.typography.fontSize.sm}px`,
      "--dewix-font-size-md": `${source.typography.fontSize.md}px`,
      "--dewix-font-size-lg": `${source.typography.fontSize.lg}px`,
      "--dewix-font-size-xl": `${source.typography.fontSize.xl}px`,
      "--dewix-font-size-2xl": `${source.typography.fontSize["2xl"]}px`,
      "--dewix-font-weight-regular": String(source.typography.fontWeight.regular),
      "--dewix-font-weight-medium": String(source.typography.fontWeight.medium),
      "--dewix-font-weight-semibold": String(source.typography.fontWeight.semibold),
      "--dewix-font-weight-bold": String(source.typography.fontWeight.bold),
      "--dewix-line-height-tight": String(source.typography.lineHeight.tight),
      "--dewix-line-height-normal": String(source.typography.lineHeight.normal),
      "--dewix-line-height-relaxed": String(source.typography.lineHeight.relaxed),
      "--dewix-space-xs": `${source.spacing.xs}px`,
      "--dewix-space-sm": `${source.spacing.sm}px`,
      "--dewix-space-md": `${source.spacing.md}px`,
      "--dewix-space-lg": `${source.spacing.lg}px`,
      "--dewix-space-xl": `${source.spacing.xl}px`,
      "--dewix-space-2xl": `${source.spacing["2xl"]}px`,
      "--dewix-border-width-none": `${source.borders.width.none}px`,
      "--dewix-border-width-thin": `${source.borders.width.thin}px`,
      "--dewix-border-width-medium": `${source.borders.width.medium}px`,
      "--dewix-border-width-thick": `${source.borders.width.thick}px`,
      "--dewix-radius-none": `${source.radius.none}px`,
      "--dewix-radius-sm": `${source.radius.sm}px`,
      "--dewix-radius-md": `${source.radius.md}px`,
      "--dewix-radius-lg": `${source.radius.lg}px`,
      "--dewix-radius-xl": `${source.radius.xl}px`,
      "--dewix-radius-full": `${source.radius.full}px`,
      "--dewix-shadow-none": formatShadowCss(source.shadows.none),
      "--dewix-shadow-sm": formatShadowCss(source.shadows.sm),
      "--dewix-shadow-md": formatShadowCss(source.shadows.md),
      "--dewix-shadow-lg": formatShadowCss(source.shadows.lg),
      "--dewix-z-base": String(source.zIndex.base),
      "--dewix-z-dropdown": String(source.zIndex.dropdown),
      "--dewix-z-sticky": String(source.zIndex.sticky),
      "--dewix-z-overlay": String(source.zIndex.overlay),
      "--dewix-z-modal": String(source.zIndex.modal),
      "--dewix-z-popover": String(source.zIndex.popover),
      "--dewix-z-toast": String(source.zIndex.toast)
    };
  }

  const tokens = source.tokens;

  return {
    ...DERIVED_VARIABLES,
    "--dewix-color-primary": tokens.colors.primary,
    "--dewix-color-primary-foreground": tokens.colors.primaryForeground,
    "--dewix-color-secondary": tokens.colors.secondary,
    "--dewix-color-secondary-foreground":
      tokens.colors.secondaryForeground ?? dewixTheme.colors.secondaryForeground,
    "--dewix-color-accent": tokens.colors.accent ?? dewixTheme.colors.accent,
    "--dewix-color-accent-foreground":
      tokens.colors.accentForeground ?? dewixTheme.colors.accentForeground,
    "--dewix-color-background": tokens.colors.background,
    "--dewix-color-surface": tokens.colors.surface,
    "--dewix-color-text": tokens.colors.text,
    "--dewix-color-text-muted": tokens.colors.textMuted,
    "--dewix-color-border": tokens.colors.border,
    "--dewix-color-error": tokens.colors.error,
    "--dewix-color-danger-foreground": "#ffffff",
    "--dewix-color-warning": tokens.colors.warning,
    "--dewix-color-success": tokens.colors.success,
    "--dewix-color-info": tokens.colors.info,
    "--dewix-font-sans": tokens.typography.fontFamily.sans,
    "--dewix-font-mono": tokens.typography.fontFamily.mono,
    "--dewix-font-size-xs": `${tokens.typography.fontSize.xs}px`,
    "--dewix-font-size-sm": `${tokens.typography.fontSize.sm}px`,
    "--dewix-font-size-md": `${tokens.typography.fontSize.md}px`,
    "--dewix-font-size-lg": `${tokens.typography.fontSize.lg}px`,
    "--dewix-font-size-xl": `${tokens.typography.fontSize.xl}px`,
    "--dewix-font-size-2xl": `${dewixTheme.typography.fontSize["2xl"]}px`,
    "--dewix-font-weight-regular": String(tokens.typography.fontWeight.regular),
    "--dewix-font-weight-medium": String(tokens.typography.fontWeight.medium),
    "--dewix-font-weight-semibold": String(tokens.typography.fontWeight.semibold),
    "--dewix-font-weight-bold": String(tokens.typography.fontWeight.bold),
    "--dewix-line-height-tight": String(tokens.typography.lineHeight.tight),
    "--dewix-line-height-normal": String(tokens.typography.lineHeight.normal),
    "--dewix-line-height-relaxed": String(tokens.typography.lineHeight.relaxed),
    "--dewix-space-xs": `${tokens.spacing.xs}px`,
    "--dewix-space-sm": `${tokens.spacing.sm}px`,
    "--dewix-space-md": `${tokens.spacing.md}px`,
    "--dewix-space-lg": `${tokens.spacing.lg}px`,
    "--dewix-space-xl": `${tokens.spacing.xl}px`,
    "--dewix-space-2xl": `${dewixTheme.spacing["2xl"]}px`,
    "--dewix-border-width-none": `${tokens.borders.width.none}px`,
    "--dewix-border-width-thin": `${tokens.borders.width.thin}px`,
    "--dewix-border-width-medium": `${tokens.borders.width.medium}px`,
    "--dewix-border-width-thick": `${tokens.borders.width.thick}px`,
    "--dewix-radius-none": `${tokens.borders.radius.none}px`,
    "--dewix-radius-sm": `${tokens.borders.radius.sm}px`,
    "--dewix-radius-md": `${tokens.borders.radius.md}px`,
    "--dewix-radius-lg": `${tokens.borders.radius.lg}px`,
    "--dewix-radius-xl": `${dewixTheme.radius.xl}px`,
    "--dewix-radius-full": `${tokens.borders.radius.full}px`,
    "--dewix-shadow-none": formatShadowCss(tokens.shadows.none),
    "--dewix-shadow-sm": formatShadowCss(tokens.shadows.sm),
    "--dewix-shadow-md": formatShadowCss(tokens.shadows.md),
    "--dewix-shadow-lg": formatShadowCss(tokens.shadows.lg),
    "--dewix-z-base": String(dewixTheme.zIndex.base),
    "--dewix-z-dropdown": String(dewixTheme.zIndex.dropdown),
    "--dewix-z-sticky": String(dewixTheme.zIndex.sticky),
    "--dewix-z-overlay": String(dewixTheme.zIndex.overlay),
    "--dewix-z-modal": String(dewixTheme.zIndex.modal),
    "--dewix-z-popover": String(dewixTheme.zIndex.popover),
    "--dewix-z-toast": String(dewixTheme.zIndex.toast)
  };
}
