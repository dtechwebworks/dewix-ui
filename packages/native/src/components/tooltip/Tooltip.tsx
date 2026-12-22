import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
} from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { darkTheme, lightTheme } from "@dewix/theme";
import {
  useControllableState,
  useMergedRefs,
  useScopedTheme,
} from "../../utils/hooks";
import { boxStyle, shadowStyle, textOverride } from "../../utils/style";
import type { ForwardRefComponent, MeasureHandle } from "../../utils/types";
import type { TooltipProps } from "./Tooltip.types";

const ARROW = 10;

export const Tooltip: ForwardRefComponent<
  TooltipProps,
  ComponentRef<typeof Pressable>
> = forwardRef<ComponentRef<typeof Pressable>, TooltipProps>(function Tooltip(
  {
    content,
    children,
    placement = "top",
    variant = "inverted",
    visible,
    defaultVisible = false,
    onVisibleChange,
    disabled,
    onPress,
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
    contentStyle,
    textStyle,
    ...rest
  },
  ref
) {
  const { theme } = useScopedTheme(themeProp);
  const { width: screenW, height: screenH } = useWindowDimensions();
  const [open, setOpen] = useControllableState(
    visible,
    defaultVisible,
    onVisibleChange
  );
  const triggerRef = useRef<MeasureHandle>(null);
  const setRefs = useMergedRefs(triggerRef, ref);
  const [anchor, setAnchor] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
  }>();
  const [bubble, setBubble] = useState<{ w: number; h: number }>();

  useEffect(() => {
    if (!open) {
      setAnchor(undefined);
      setBubble(undefined);
      return;
    }
    triggerRef.current?.measureInWindow(
      (x: number, y: number, w: number, h: number) => setAnchor({ x, y, w, h })
    );
  }, [open, screenW, screenH]);

  const palette = {
    inverted: { bg: theme.colors.text, fg: theme.colors.background },
    dark: { bg: darkTheme.colors.surface, fg: darkTheme.colors.text },
    light: { bg: lightTheme.colors.background, fg: lightTheme.colors.text },
  }[variant];
  const fill = bg ?? palette.bg;

  let top = 0;
  let left = 0;
  let above = placement === "top";
  if (anchor && bubble) {
    const need = bubble.h + ARROW;
    if (above && anchor.y - need < 8) above = false;
    else if (!above && anchor.y + anchor.h + need > screenH - 8) above = true;
    top = above ? anchor.y - need + ARROW / 2 : anchor.y + anchor.h + ARROW / 2;
    left = Math.min(
      Math.max(8, anchor.x + anchor.w / 2 - bubble.w / 2),
      screenW - bubble.w - 8
    );
  }
  const ready = !!anchor && !!bubble;

  return (
    <>
      <Pressable
        ref={setRefs}
        collapsable={false}
        accessibilityRole="button"
        accessibilityHint={
          typeof content === "string" ? content : "Shows more information"
        }
        accessibilityState={{ disabled: !!disabled, expanded: open }}
        disabled={disabled}
        onPress={(e) => {
          setOpen(!open);
          onPress?.(e);
        }}
        style={[styles.trigger, style]}
        {...rest}
      >
        {children}
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close tooltip"
          style={StyleSheet.absoluteFill}
          onPress={() => setOpen(false)}
        />
        <View
          onLayout={(e) => {
            const { width: w, height: h } = e.nativeEvent.layout;
            // measure once, then pin the width so moving near an edge cannot re-wrap it
            setBubble((previous) => previous ?? { w: Math.ceil(w), h });
          }}
          style={[
            styles.bubble,
            {
              top,
              left,
              width: bubble?.w,
              opacity: ready ? 1 : 0,
              backgroundColor: fill,
              borderRadius: theme.radius.md,
              paddingHorizontal: theme.spacing.sm + theme.spacing.xs,
              paddingVertical: theme.spacing.sm,
            },
            variant === "light" && {
              borderWidth: theme.borders.width.thin,
              borderColor: lightTheme.colors.border,
            },
            shadowStyle(theme.shadows.md, 6),
            boxStyle(theme, {
              borderColor,
              borderWidth,
              radius,
              elevation,
              px,
              py,
            }),
            contentStyle,
          ]}
        >
          {typeof content === "string" ? (
            <Text
              style={[
                { color: palette.fg, fontSize: theme.typography.fontSize.sm },
                textOverride({ color, fontSize, fontWeight }),
                textStyle,
              ]}
            >
              {content}
            </Text>
          ) : (
            content
          )}
          {ready ? (
            <View
              style={[
                styles.arrow,
                {
                  backgroundColor: fill,
                  left: Math.min(
                    Math.max(8, anchor.x + anchor.w / 2 - left - ARROW / 2),
                    bubble.w - ARROW - 8
                  ),
                },
                above ? { bottom: -ARROW / 2 } : { top: -ARROW / 2 },
              ]}
            />
          ) : null}
        </View>
      </Modal>
    </>
  );
});

const styles = StyleSheet.create({
  trigger: {
    minWidth: 44,
    minHeight: 44,
    alignSelf: "flex-start",
    alignItems: "center",
    justifyContent: "center",
  },
  bubble: { position: "absolute", maxWidth: 240 },
  arrow: {
    position: "absolute",
    width: ARROW,
    height: ARROW,
    transform: [{ rotate: "45deg" }],
  },
});
