import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
} from "react";
import {
  ActivityIndicator,
  Keyboard,
  View,
  type TextInput,
} from "react-native";
import {
  ThemeScope,
  useControllableState,
  useScopedTheme,
} from "../../utils/hooks";
import { SuggestionList, type Suggestion } from "../../utils/SuggestionList";
import type { ForwardRefComponent } from "../../utils/types";
import { Input } from "../input/Input";
import type { InputProps } from "../input/Input.types";

export interface AutocompleteProps extends InputProps {
  suggestions: Suggestion[];
  onSuggestionSelect?: (suggestion: Suggestion) => void;
  /** Turn off when the server already filtered the suggestions. */
  filter?: boolean;
  loading?: boolean;
  minChars?: number;
  emptyText?: string;
}

/** Free text with suggestions: the value is whatever is typed. */
export const Autocomplete: ForwardRefComponent<
  AutocompleteProps,
  ComponentRef<typeof TextInput>
> = forwardRef<ComponentRef<typeof TextInput>, AutocompleteProps>(
  function Autocomplete(
    {
      suggestions,
      onSuggestionSelect,
      filter = true,
      loading = false,
      minChars = 1,
      emptyText = "No suggestions",
      value,
      defaultValue = "",
      onChangeText,
      onFocus,
      onBlur,
      style,
      theme: themeProp,
      ...rest
    },
    ref
  ) {
    const { theme, scope } = useScopedTheme(themeProp);
    const [text, setText] = useControllableState(
      value,
      defaultValue,
      onChangeText
    );
    const [open, setOpen] = useState(false);
    const closing = useRef<ReturnType<typeof setTimeout>>(undefined);
    useEffect(() => () => clearTimeout(closing.current), []);

    const query = text.trim().toLowerCase();
    const items = filter
      ? suggestions.filter((s) => s.label.toLowerCase().includes(query))
      : suggestions;

    return (
      <ThemeScope.Provider value={scope}>
        <View style={[{ gap: theme.spacing.xs, alignSelf: "stretch" }, style]}>
          <Input
            ref={ref}
            autoCorrect={false}
            {...rest}
            theme={scope}
            value={text}
            onChangeText={(t) => {
              setText(t);
              setOpen(true);
            }}
            onFocus={(e) => {
              clearTimeout(closing.current);
              setOpen(true);
              onFocus?.(e);
            }}
            // delayed, so a tap on a row lands even if the parent does not persist taps
            onBlur={(e) => {
              closing.current = setTimeout(() => setOpen(false), 150);
              onBlur?.(e);
            }}
            rightIcon={
              loading ? (
                <ActivityIndicator
                  size="small"
                  color={theme.colors.textMuted}
                />
              ) : (
                rest.rightIcon
              )
            }
          />
          {open && query.length >= minChars && !loading ? (
            <SuggestionList
              items={items}
              emptyText={emptyText}
              onSelect={(item) => {
                setText(item.label);
                setOpen(false);
                Keyboard.dismiss();
                onSuggestionSelect?.(item);
              }}
            />
          ) : null}
        </View>
      </ThemeScope.Provider>
    );
  }
);
