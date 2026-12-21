import { Pressable, StyleSheet, Text, type PressableProps } from "react-native";

export interface ButtonProps extends PressableProps {
  title: string;
  variant?: "primary" | "secondary";
}

export function Button({ title, variant = "primary", style, ...rest }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.base,
        variant === "primary" ? styles.primary : styles.secondary,
        pressed && styles.pressed,
        typeof style === "function" ? style({ pressed }) : style,
      ]}
      {...rest}
    >
      <Text style={[styles.text, variant === "secondary" && styles.secondaryText]}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  primary: { backgroundColor: "#7c3aed" },
  secondary: { backgroundColor: "#f3f4f6" },
  pressed: { opacity: 0.85 },
  text: { color: "#ffffff", fontSize: 16, fontWeight: "600" },
  secondaryText: { color: "#111827" },
});