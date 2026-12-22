import { forwardRef, useState, type ComponentRef } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type TextInput,
} from "react-native";
import {
  ThemeScope,
  useControllableState,
  useScopedTheme,
} from "../../utils/hooks";
import { Chevron } from "../../utils/marks";
import type { ForwardRefComponent } from "../../utils/types";
import { BottomSheet } from "../bottom-sheet/BottomSheet";
import { Input } from "../input/Input";
import type { InputProps } from "../input/Input.types";
import { ListItem } from "../list-item/ListItem";
import { defaultCountries, flagEmoji, type Country } from "./countries";

export interface PhoneValue {
  country: string;
  /** National digits only. */
  number: string;
}

export interface PhoneMeta {
  /** e.g. "+919876543210", or "" when empty. */
  e164: string;
  /** Length check only, not a carrier lookup. */
  isValid: boolean;
}

export interface PhoneNumberFieldProps
  extends Omit<
    InputProps,
    "value" | "defaultValue" | "onChangeText" | "onValueChange" | "leftIcon"
  > {
  value?: PhoneValue;
  defaultValue?: PhoneValue;
  onValueChange?: (value: PhoneValue, meta: PhoneMeta) => void;
  countries?: Country[];
}

export const PhoneNumberField: ForwardRefComponent<
  PhoneNumberFieldProps,
  ComponentRef<typeof TextInput>
> = forwardRef<ComponentRef<typeof TextInput>, PhoneNumberFieldProps>(
  function PhoneNumberField(
    {
      value,
      defaultValue,
      onValueChange,
      countries = defaultCountries,
      theme: themeProp,
      ...rest
    },
    ref
  ) {
    const { theme, scope } = useScopedTheme(themeProp);
    const metaFor = ({ country, number }: PhoneValue): PhoneMeta => {
      const c = countries.find((x) => x.code === country);
      return {
        e164: c && number ? `+${c.dialCode}${number}` : "",
        isValid:
          !!c && number.length >= c.minLength && number.length <= c.maxLength,
      };
    };
    const [phone, setPhone] = useControllableState<PhoneValue>(
      value,
      defaultValue ?? { country: countries[0]?.code ?? "", number: "" },
      (v) => onValueChange?.(v, metaFor(v))
    );
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const country =
      countries.find((c) => c.code === phone.country) ?? countries[0];
    const needle = query.trim().toLowerCase().replace(/^\+/, "");
    const matches = countries.filter(
      (c) =>
        c.name.toLowerCase().includes(needle) || c.dialCode.startsWith(needle)
    );
    const close = () => {
      setOpen(false);
      setQuery("");
    };

    return (
      <ThemeScope.Provider value={scope}>
        <Input
          ref={ref}
          placeholder="Phone number"
          {...rest}
          theme={scope}
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
          autoComplete="tel"
          value={phone.number}
          onChangeText={(t) => {
            let digits = t.replace(/\D/g, "");
            // autofill and paste often include the dial code
            if (
              country &&
              t.trim().startsWith("+") &&
              digits.startsWith(country.dialCode)
            )
              digits = digits.slice(country.dialCode.length);
            setPhone({
              country: phone.country,
              number: digits.slice(0, country?.maxLength ?? 15),
            });
          }}
          leftIcon={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Country code, ${country?.name ?? "none"} +${
                country?.dialCode ?? ""
              }`}
              disabled={rest.disabled || rest.readOnly}
              hitSlop={12}
              onPress={() => setOpen(true)}
              style={[
                styles.country,
                {
                  gap: theme.spacing.xs,
                  paddingRight: theme.spacing.sm,
                  borderRightColor: theme.colors.border,
                },
              ]}
            >
              <Text
                style={{
                  color: theme.colors.text,
                  fontSize: theme.typography.fontSize.md,
                }}
              >
                {country
                  ? `${flagEmoji(country.code)} +${country.dialCode}`
                  : "+"}
              </Text>
              <Chevron
                size={6}
                direction="down"
                color={theme.colors.textMuted}
              />
            </Pressable>
          }
        />
        <BottomSheet
          visible={open}
          onClose={close}
          title="Country"
          theme={scope}
          height="70%"
          header={
            <Input
              value={query}
              onChangeText={setQuery}
              placeholder="Search name or code"
              accessibilityLabel="Search countries"
              autoCorrect={false}
              clearable
            />
          }
        >
          <View>
            {matches.map((c) => (
              <ListItem
                key={c.code}
                title={`${flagEmoji(c.code)}  ${c.name}`}
                value={`+${c.dialCode}`}
                divider
                px={0}
                onPress={() => {
                  setPhone({
                    country: c.code,
                    number: phone.number.slice(0, c.maxLength),
                  });
                  close();
                }}
              />
            ))}
          </View>
        </BottomSheet>
      </ThemeScope.Provider>
    );
  }
);

const styles = StyleSheet.create({
  country: { flexDirection: "row", alignItems: "center", borderRightWidth: 1 },
});
