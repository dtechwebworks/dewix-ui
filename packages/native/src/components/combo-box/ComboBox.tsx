import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
} from "react";
import { Keyboard, Pressable, View, type TextInput } from "react-native";
import {
  ThemeScope,
  useControllableState,
  useScopedTheme,
} from "../../utils/hooks";
import { Chevron } from "../../utils/marks";
import { SuggestionList, type Suggestion } from "../../utils/SuggestionList";
import type { ForwardRefComponent } from "../../utils/types";
import { Input } from "../input/Input";
import type { InputProps } from "../input/Input.types";

export interface ComboBoxProps
  extends Omit<
    InputProps,
    "value" | "defaultValue" | "onChangeText" | "onValueChange"
  > {
  options: Suggestion[];
  /** The selected option's value, or "" for none. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  emptyText?: string;
}

/** Type to filter, but only a listed option can be chosen. */
export const ComboBox: ForwardRefComponent<
  ComboBoxProps,
  ComponentRef<typeof TextInput>
> = forwardRef<ComponentRef<typeof TextInput>, ComboBoxProps>(function ComboBox(
  {
    options,
    value,
    defaultValue = "",
    onValueChange,
    emptyText = "No matches",
    onFocus,
    onBlur,
    style,
    theme: themeProp,
    ...rest
  },
  ref
) {
  const { theme, scope } = useScopedTheme(themeProp);
  const [selected, setSelected] = useControllableState(
    value,
    defaultValue,
    onValueChange
  );
  // null means "not typing": show the selected label
  const [query, setQuery] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const closing = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(closing.current), []);

  const label = options.find((o) => o.value === selected)?.label ?? "";
  const needle = (query ?? "").trim().toLowerCase();
  const items = options.filter((o) => o.label.toLowerCase().includes(needle));
  const close = () => {
    setOpen(false);
    setQuery(null);
  };

  return (
    <ThemeScope.Provider value={scope}>
      <View style={[{ gap: theme.spacing.xs, alignSelf: "stretch" }, style]}>
        <Input
          ref={ref}
          autoCorrect={false}
          {...rest}
          theme={scope}
          value={query ?? label}
          onChangeText={(t) => {
            setQuery(t);
            setOpen(true);
            if (!t) setSelected("");
          }}
          onFocus={(e) => {
            clearTimeout(closing.current);
            setOpen(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            closing.current = setTimeout(close, 150);
            onBlur?.(e);
          }}
          rightIcon={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={open ? "Hide options" : "Show options"}
              disabled={rest.disabled || rest.readOnly}
              hitSlop={14}
              onPress={() => (open ? close() : setOpen(true))}
            >
              <Chevron
                direction={open ? "up" : "down"}
                color={theme.colors.textMuted}
              />
            </Pressable>
          }
        />
        {open ? (
          <SuggestionList
            items={items}
            selected={selected}
            emptyText={emptyText}
            onSelect={(item) => {
              setSelected(item.value);
              close();
              Keyboard.dismiss();
            }}
          />
        ) : null}
      </View>
    </ThemeScope.Provider>
  );
});
