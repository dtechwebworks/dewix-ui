import { forwardRef, type ComponentRef } from "react";
import { Text, View, type TextInput } from "react-native";
import { useControllableState, useScopedTheme } from "../../utils/hooks";
import type { ForwardRefComponent } from "../../utils/types";
import { Input } from "../input/Input";
import type { InputProps } from "../input/Input.types";

export interface TextareaProps
  extends Omit<
    InputProps,
    "multiline" | "secureTextEntry" | "clearable" | "onClear"
  > {
  /** Grow with content, between `rows` and `maxRows`. */
  autoHeight?: boolean;
  rows?: number;
  maxRows?: number;
  /** Character counter; shows "n / maxLength" when maxLength is set. */
  showCount?: boolean;
}

export const Textarea: ForwardRefComponent<
  TextareaProps,
  ComponentRef<typeof TextInput>
> = forwardRef<ComponentRef<typeof TextInput>, TextareaProps>(function Textarea(
  {
    autoHeight = false,
    rows = 4,
    maxRows = 8,
    showCount = false,
    maxLength,
    value,
    defaultValue = "",
    onChangeText,
    textStyle,
    style,
    theme: themeProp,
    size = "md",
    ...rest
  },
  ref
) {
  const { theme } = useScopedTheme(themeProp);
  const [text, setText] = useControllableState(
    value,
    defaultValue,
    onChangeText
  );
  const fontSize = rest.fontSize ?? theme.typography.fontSize[size];
  const line = Math.round(fontSize * theme.typography.lineHeight.normal);
  const padding = theme.spacing.sm * 2;
  const height = rows * line + padding;

  return (
    <View style={style}>
      <Input
        ref={ref}
        {...rest}
        multiline
        size={size}
        theme={themeProp}
        maxLength={maxLength}
        value={text}
        onChangeText={setText}
        scrollEnabled
        textStyle={[
          { lineHeight: line },
          autoHeight
            ? {
                minHeight: height,
                maxHeight: Math.max(rows, maxRows) * line + padding,
              }
            : { height },
          textStyle,
        ]}
      />
      {showCount ? (
        <Text
          style={{
            alignSelf: "flex-end",
            marginTop: theme.spacing.xs,
            fontSize: theme.typography.fontSize.xs,
            color:
              maxLength !== undefined && text.length >= maxLength
                ? theme.colors.error
                : theme.colors.textMuted,
          }}
        >
          {maxLength !== undefined
            ? `${text.length} / ${maxLength}`
            : text.length}
        </Text>
      ) : null}
    </View>
  );
});
