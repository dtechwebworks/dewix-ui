import { useRef } from "react";
import { PanResponder, type ViewProps } from "react-native";

/**
 * Press and drag over a plot. A mostly vertical drag is handed back to the
 * parent ScrollView. Coordinates are relative to the view with the handlers.
 */
export function usePlotTouch(
  onTouch: (x: number, y: number) => void,
  onEnd: () => void,
  enabled = true
): ViewProps {
  const latest = useRef({ onTouch, onEnd, enabled });
  latest.current = { onTouch, onEnd, enabled };
  const origin = useRef({ x: 0, y: 0 });

  return useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => latest.current.enabled,
      onPanResponderGrant: (e) => {
        const { locationX: x, locationY: y } = e.nativeEvent;
        origin.current = { x, y };
        latest.current.onTouch(x, y);
      },
      onPanResponderMove: (_, g) =>
        latest.current.onTouch(
          origin.current.x + g.dx,
          origin.current.y + g.dy
        ),
      onPanResponderTerminationRequest: (_, g) =>
        Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderRelease: () => latest.current.onEnd(),
      onPanResponderTerminate: () => latest.current.onEnd(),
    })
  ).current.panHandlers;
}
