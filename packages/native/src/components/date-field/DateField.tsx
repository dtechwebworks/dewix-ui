import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
} from "react";
import {
  Keyboard,
  Pressable,
  StyleSheet,
  View,
  type TextInput,
} from "react-native";
import { useControllableState, useScopedTheme } from "../../utils/hooks";
import { formatDMY, isOutOfRange, maskDMY, parseDMY } from "../../utils/date";
import type { ForwardRefComponent } from "../../utils/types";
import { BottomSheet } from "../bottom-sheet/BottomSheet";
import { Calendar } from "../calendar/Calendar";
import { Input } from "../input/Input";
import type { InputProps } from "../input/Input.types";

export interface DateFieldProps
  extends Omit<
    InputProps,
    "value" | "defaultValue" | "onChangeText" | "onValueChange"
  > {
  value?: Date | null;
  defaultValue?: Date | null;
  /** A date once dd/mm/yyyy is complete and valid, otherwise null. */
  onValueChange?: (date: Date | null) => void;
  minDate?: Date;
  maxDate?: Date;
  withCalendar?: boolean;
  invalidText?: string;
}

const keyOf = (d: Date | null) => (d ? formatDMY(d) : "");

export const DateField: ForwardRefComponent<
  DateFieldProps,
  ComponentRef<typeof TextInput>
> = forwardRef<ComponentRef<typeof TextInput>, DateFieldProps>(
  function DateField(
    {
      value,
      defaultValue = null,
      onValueChange,
      minDate,
      maxDate,
      withCalendar = true,
      invalidText = "Enter a valid date",
      errorText,
      theme: themeProp,
      ...rest
    },
    ref
  ) {
    const { theme, scope } = useScopedTheme(themeProp);
    const [date, setDate] = useControllableState<Date | null>(
      value,
      defaultValue,
      onValueChange
    );
    const [text, setText] = useState(() => keyOf(date));
    const [open, setOpen] = useState(false);
    const known = useRef(keyOf(date));
    const dateKey = keyOf(date);

    // only rewrite the text for outside changes, never while the user is mid-typing
    useEffect(() => {
      if (dateKey === known.current) return;
      known.current = dateKey;
      setText(dateKey);
    }, [dateKey]);

    const apply = (nextText: string) => {
      setText(nextText);
      const parsed = parseDMY(nextText);
      const next =
        parsed && !isOutOfRange(parsed, minDate, maxDate) ? parsed : null;
      if (keyOf(next) === known.current) return;
      known.current = keyOf(next);
      setDate(next);
    };

    const invalid = text.length === 10 && !date;

    return (
      <>
        <Input
          ref={ref}
          placeholder="dd/mm/yyyy"
          keyboardType="number-pad"
          maxLength={10}
          {...rest}
          theme={scope}
          value={text}
          onChangeText={(t) => apply(maskDMY(t))}
          errorText={errorText ?? (invalid ? invalidText : undefined)}
          rightIcon={
            withCalendar ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open calendar"
                disabled={rest.disabled || rest.readOnly}
                hitSlop={12}
                onPress={() => {
                  Keyboard.dismiss();
                  setOpen(true);
                }}
              >
                <View
                  style={[styles.icon, { borderColor: theme.colors.textMuted }]}
                >
                  <View
                    style={[
                      styles.iconTop,
                      { backgroundColor: theme.colors.textMuted },
                    ]}
                  />
                </View>
              </Pressable>
            ) : (
              rest.rightIcon
            )
          }
        />
        <BottomSheet
          visible={open}
          onClose={() => setOpen(false)}
          title={rest.label ?? "Select date"}
          theme={scope}
        >
          <Calendar
            value={date}
            minDate={minDate}
            maxDate={maxDate}
            onValueChange={(d) => {
              apply(formatDMY(d));
              setOpen(false);
            }}
          />
        </BottomSheet>
      </>
    );
  }
);

const styles = StyleSheet.create({
  icon: { width: 18, height: 18, borderWidth: 2, borderRadius: 4 },
  iconTop: { height: 4 },
});
