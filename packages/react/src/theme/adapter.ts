import type { Theme } from "@dewix/theme";
import { createTheme as createCoreTheme } from "dewixjs";
import type { ThemeDefinition } from "dewixjs";

/**
 * Converts a platform-independent `@dewix/theme` definition into a `dewixjs` `ThemeDefinition`.
 * Keeps `@dewix/theme` completely decoupled from `dewixjs`.
 */
export function toDewixThemeDefinition(theme: Theme): ThemeDefinition {
  return createCoreTheme(theme.name, {
    mode: theme.mode,
    tokens: {
      colors: {
        primary: theme.colors.primary,
        primaryForeground: theme.colors.primaryForeground,
        secondary: theme.colors.secondary,
        secondaryForeground: theme.colors.secondaryForeground,
        accent: theme.colors.accent,
        accentForeground: theme.colors.accentForeground,
        background: theme.colors.background,
        surface: theme.colors.surface,
        text: theme.colors.text,
        textMuted: theme.colors.textMuted,
        border: theme.colors.border,
        error: theme.colors.error,
        warning: theme.colors.warning,
        success: theme.colors.success,
        info: theme.colors.info
      },
      typography: {
        fontFamily: {
          sans: theme.typography.fontFamily.sans,
          mono: theme.typography.fontFamily.mono
        },
        fontSize: {
          xs: theme.typography.fontSize.xs,
          sm: theme.typography.fontSize.sm,
          md: theme.typography.fontSize.md,
          lg: theme.typography.fontSize.lg,
          xl: theme.typography.fontSize.xl
        },
        fontWeight: {
          regular: theme.typography.fontWeight.regular,
          medium: theme.typography.fontWeight.medium,
          semibold: theme.typography.fontWeight.semibold,
          bold: theme.typography.fontWeight.bold
        },
        lineHeight: {
          tight: theme.typography.lineHeight.tight,
          normal: theme.typography.lineHeight.normal,
          relaxed: theme.typography.lineHeight.relaxed
        }
      },
      spacing: {
        xs: theme.spacing.xs,
        sm: theme.spacing.sm,
        md: theme.spacing.md,
        lg: theme.spacing.lg,
        xl: theme.spacing.xl
      },
      borders: {
        radius: {
          none: theme.radius.none,
          sm: theme.radius.sm,
          md: theme.radius.md,
          lg: theme.radius.lg,
          full: theme.radius.full
        },
        width: {
          none: theme.borders.width.none,
          thin: theme.borders.width.thin,
          medium: theme.borders.width.medium,
          thick: theme.borders.width.thick
        }
      },
      shadows: {
        none: theme.shadows.none,
        sm: theme.shadows.sm,
        md: theme.shadows.md,
        lg: theme.shadows.lg
      }
    }
  });
}
