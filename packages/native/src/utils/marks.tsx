import { View } from "react-native";

/** Icon shapes drawn with Views: no icon library, identical on both platforms. */
export function CheckMark({ size, color }: { size: number; color: string }) {
  return (
    <View
      style={{
        width: size * 0.35,
        height: size * 0.6,
        marginTop: -size * 0.1,
        borderColor: color,
        borderRightWidth: 2,
        borderBottomWidth: 2,
        transform: [{ rotate: "45deg" }],
      }}
    />
  );
}

export function Chevron({
  size = 8,
  color,
  direction = "right",
}: {
  size?: number;
  color: string;
  direction?: "right" | "down" | "left" | "up";
}) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderColor: color,
        borderRightWidth: 2,
        borderBottomWidth: 2,
        transform: [
          {
            rotate: {
              right: "-45deg",
              down: "45deg",
              left: "135deg",
              up: "-135deg",
            }[direction],
          },
        ],
      }}
    />
  );
}
