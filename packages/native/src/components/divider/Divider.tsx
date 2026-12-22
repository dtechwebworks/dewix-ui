import { forwardRef, type ComponentRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewProps,
} from "react-native";
import { useScopedTheme } from "../../utils/hooks";
import { textOverride } from "../../utils/style";
import type {
  ForwardRefComponent,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";

export interface DividerProps extends ViewProps, TextStyleProps {
  orientation?: "horizontal" | "vertical";
  /** Horizontal dividers only. */
  label?: string;
  labelPosition?: "left" | "center" | "right";
  thickness?: number;
  /** Line color. */
  color?: string;
  dashed?: boolean;
  theme?: ThemeProp;
  textStyle?: StyleProp<TextStyle>;
}

export const Divider: ForwardRefComponent<
  DividerProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, DividerProps>(function Divider(
  {
    orientation = "horizontal",
    label,
    labelPosition = "center",
    thickness,
    color,
    dashed = false,
    theme: themeProp,
    fontSize,
    fontWeight,
    style,
    textStyle,
    ...rest
  },
  ref
) {
  const { theme } = useScopedTheme(themeProp);
  const t = thickness ?? theme.borders.width.thin;
  const line = color ?? theme.colors.border;
  const vertical = orientation === "vertical";

  // A dashed border only renders reliably on all four sides, so clip a doubled box down to one edge.
  const segment = (flex: number) => (
    <View
      style={[
        { overflow: "hidden" },
        vertical ? { width: t, flex } : { height: t, flex },
      ]}
    >
      <View
        style={
          dashed
            ? [
                { borderStyle: "dashed", borderWidth: t, borderColor: line },
                vertical ? { width: t * 2, height: "100%" } : { height: t * 2 },
              ]
            : [{ flex: 1, backgroundColor: line }]
        }
      />
    </View>
  );

  if (vertical) {
    return (
      <View ref={ref} style={[styles.vertical, style]} {...rest}>
        {segment(1)}
      </View>
    );
  }

  return (
    <View
      ref={ref}
      style={[styles.horizontal, { gap: theme.spacing.sm }, style]}
      {...rest}
    >
      {label ? (
        <>
          {labelPosition === "left" ? (
            <View style={{ width: theme.spacing.md }}>{segment(0)}</View>
          ) : (
            segment(1)
          )}
          <Text
            style={[
              {
                color: theme.colors.textMuted,
                fontSize: theme.typography.fontSize.xs,
              },
              textOverride({ fontSize, fontWeight }),
              textStyle,
            ]}
          >
            {label}
          </Text>
          {labelPosition === "right" ? (
            <View style={{ width: theme.spacing.md }}>{segment(0)}</View>
          ) : (
            segment(1)
          )}
        </>
      ) : (
        segment(1)
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  horizontal: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "stretch",
  },
  vertical: { alignSelf: "stretch" },
});
