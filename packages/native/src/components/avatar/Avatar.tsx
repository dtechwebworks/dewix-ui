import {
  Children,
  createContext,
  forwardRef,
  useContext,
  useState,
  type ComponentRef,
  type ReactNode,
} from "react";
import {
  Image,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type TextStyle,
  type ViewProps,
} from "react-native";
import { ThemeScope, useScopedTheme } from "../../utils/hooks";
import { boxStyle, textOverride, weight, withAlpha } from "../../utils/style";
import type {
  BoxStyleProps,
  ForwardRefComponent,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
export type AvatarShape = "circle" | "rounded" | "square";
export type AvatarStatus = "online" | "offline" | "busy" | "away";

export interface AvatarProps extends ViewProps, BoxStyleProps, TextStyleProps {
  source?: ImageSourcePropType;
  /** Shorthand for a remote image. */
  uri?: string;
  /** Used for fallback initials and the accessibility label. */
  name?: string;
  size?: AvatarSize;
  shape?: AvatarShape;
  status?: AvatarStatus;
  theme?: ThemeProp;
  textStyle?: StyleProp<TextStyle>;
}

const SIZES: Record<AvatarSize, number> = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 56,
  xl: 80,
};
const GroupContext = createContext<{ size?: AvatarSize; shape?: AvatarShape }>(
  {}
);

function initials(name?: string) {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  const first = Array.from(parts[0] ?? "")[0] ?? "?";
  const last =
    parts.length > 1 ? Array.from(parts[parts.length - 1] ?? "")[0] ?? "" : "";
  return (first + last).toUpperCase();
}

export const Avatar: ForwardRefComponent<
  AvatarProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, AvatarProps>(function Avatar(
  {
    source,
    uri,
    name,
    size,
    shape,
    status,
    theme: themeProp,
    bg,
    borderColor,
    borderWidth,
    radius,
    elevation,
    px,
    py,
    color,
    fontSize,
    fontWeight,
    style,
    textStyle,
    accessibilityLabel,
    ...rest
  },
  ref
) {
  const group = useContext(GroupContext);
  const { theme } = useScopedTheme(themeProp);
  const { colors } = theme;
  const s = size ?? group.size ?? "md";
  const sh = shape ?? group.shape ?? "circle";
  const dim = SIZES[s];
  const image = source ?? (uri ? { uri } : undefined);
  const key = uri ?? JSON.stringify(source);
  // remembering which source failed means a new source is retried automatically
  const [failed, setFailed] = useState<string>();
  const borderRadius =
    sh === "circle"
      ? theme.radius.full
      : sh === "rounded"
      ? theme.radius.lg
      : theme.radius.none;
  const box = boxStyle(theme, {
    bg,
    borderColor,
    borderWidth,
    radius,
    elevation,
    px,
    py,
  });
  const statusColor =
    status &&
    {
      online: colors.success,
      offline: colors.textMuted,
      busy: colors.error,
      away: colors.warning,
    }[status];
  const dot = Math.max(8, Math.round(dim * 0.26));

  return (
    <View
      ref={ref}
      accessible
      accessibilityRole="image"
      accessibilityLabel={
        accessibilityLabel ??
        [name ?? "Avatar", status].filter(Boolean).join(", ")
      }
      style={[{ width: dim, height: dim }, style]}
      {...rest}
    >
      <View
        style={[
          styles.frame,
          { borderRadius, backgroundColor: colors.surface },
          box,
        ]}
      >
        <View
          style={[
            StyleSheet.absoluteFill,
            styles.center,
            { backgroundColor: bg ?? withAlpha(colors.primary, 0.14) },
          ]}
        >
          <Text
            style={[
              {
                color: colors.primary,
                fontSize: Math.round(dim * 0.38),
                fontWeight: weight(theme.typography.fontWeight.semibold),
                includeFontPadding: false,
              },
              textOverride({ color, fontSize, fontWeight }),
              textStyle,
            ]}
          >
            {initials(name)}
          </Text>
        </View>
        {image && failed !== key ? (
          <Image
            source={image}
            onError={() => setFailed(key)}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />
        ) : null}
      </View>
      {statusColor ? (
        <View
          style={[
            styles.status,
            {
              width: dot,
              height: dot,
              borderRadius: theme.radius.full,
              backgroundColor: statusColor,
              borderColor: colors.background,
            },
          ]}
        />
      ) : null}
    </View>
  );
});

export interface AvatarGroupProps extends ViewProps {
  children: ReactNode;
  /** Avatars shown before collapsing into +N. */
  max?: number;
  /** Real total when you only render some of them. */
  total?: number;
  size?: AvatarSize;
  shape?: AvatarShape;
  theme?: ThemeProp;
}

export const AvatarGroup: ForwardRefComponent<
  AvatarGroupProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, AvatarGroupProps>(
  function AvatarGroup(
    {
      children,
      max = 4,
      total,
      size = "md",
      shape = "circle",
      theme: themeProp,
      style,
      ...rest
    },
    ref
  ) {
    const { theme, scope } = useScopedTheme(themeProp);
    const items = Children.toArray(children);
    const shown = items.slice(0, max);
    const extra = (total ?? items.length) - shown.length;
    const dim = SIZES[size];
    const overlap = -Math.round(dim * 0.3);
    const ring = {
      borderWidth: theme.borders.width.medium,
      borderColor: theme.colors.background,
      borderRadius:
        shape === "circle"
          ? theme.radius.full
          : shape === "rounded"
          ? theme.radius.lg + 2
          : 0,
    };

    return (
      <ThemeScope.Provider value={scope}>
        <GroupContext.Provider value={{ size, shape }}>
          <View ref={ref} style={[styles.group, style]} {...rest}>
            {shown.map((child, i) => (
              <View key={i} style={[ring, i > 0 && { marginLeft: overlap }]}>
                {child}
              </View>
            ))}
            {extra > 0 ? (
              <View
                accessible
                accessibilityLabel={`${extra} more`}
                style={[
                  ring,
                  styles.center,
                  {
                    marginLeft: overlap,
                    width: dim + 4,
                    height: dim + 4,
                    backgroundColor: theme.colors.surface,
                  },
                ]}
              >
                <Text
                  style={{
                    color: theme.colors.text,
                    fontSize: Math.round(dim * 0.32),
                    fontWeight: weight(theme.typography.fontWeight.semibold),
                  }}
                >
                  +{extra}
                </Text>
              </View>
            ) : null}
          </View>
        </GroupContext.Provider>
      </ThemeScope.Provider>
    );
  }
);

const styles = StyleSheet.create({
  frame: { flex: 1, overflow: "hidden" },
  center: { alignItems: "center", justifyContent: "center" },
  status: { position: "absolute", right: 0, bottom: 0, borderWidth: 2 },
  group: { flexDirection: "row", alignItems: "center" },
});
