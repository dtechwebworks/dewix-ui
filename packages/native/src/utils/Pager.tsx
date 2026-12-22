import { useEffect, useRef, type ReactNode } from "react";
import { Animated, View } from "react-native";
import type { ScrollHandle } from "./types";

interface PagerProps {
  index: number;
  onIndexChange: (index: number) => void;
  /** Receives the live scroll offset, for indicators that follow the finger. */
  scrollX: Animated.Value;
  width: number;
  onWidthChange: (width: number) => void;
  height?: number;
  nativeDriver: boolean;
  pages: ReactNode[];
}

export function Pager({
  index,
  onIndexChange,
  scrollX,
  width,
  onWidthChange,
  height,
  nativeDriver,
  pages,
}: PagerProps) {
  const scroller = useRef<ScrollHandle | null>(null);
  const shown = useRef(index);

  useEffect(() => {
    if (!width || shown.current === index) return;
    shown.current = index;
    scroller.current?.scrollTo({ x: index * width, animated: true });
  }, [index, width]);

  // rotation or first layout: jump without animating
  useEffect(() => {
    if (!width) return;
    scroller.current?.scrollTo({ x: shown.current * width, animated: false });
    scrollX.setValue(shown.current * width);
  }, [width, scrollX]);

  return (
    <View
      style={height === undefined ? { flex: 1 } : { height }}
      onLayout={(e) => onWidthChange(e.nativeEvent.layout.width)}
    >
      <Animated.ScrollView
        ref={(node) => {
          scroller.current = node;
        }}
        horizontal
        pagingEnabled
        nestedScrollEnabled
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: nativeDriver }
        )}
        onMomentumScrollEnd={(e) => {
          const next = Math.round(e.nativeEvent.contentOffset.x / (width || 1));
          if (next === shown.current) return;
          shown.current = next;
          onIndexChange(next);
        }}
      >
        {pages.map((page, i) => (
          <View
            key={i}
            style={{ width }}
            accessibilityElementsHidden={i !== index}
            importantForAccessibility={
              i === index ? "auto" : "no-hide-descendants"
            }
          >
            {page}
          </View>
        ))}
      </Animated.ScrollView>
    </View>
  );
}
