import {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  createContext,
  type Ref,
  type RefObject,
} from "react";
import { Animated, Easing } from "react-native";
import { useDewixTheme } from "../theme";
import type { ThemeProp } from "./types";

/** Lets a parent's `theme` override reach its Dewix children. */
export const ThemeScope = createContext<ThemeProp | undefined>(undefined);

export function useScopedTheme(themeProp?: ThemeProp) {
  const inherited = useContext(ThemeScope);
  const scope = themeProp ?? inherited;
  return { ...useDewixTheme(scope), scope };
}

export function useControllableState<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void
) {
  const [internal, setInternal] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : internal;
  const set = useCallback(
    (next: T) => {
      if (!controlled) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange]
  );
  return [current, set] as const;
}

export function useMergedRefs<T>(
  local: RefObject<T | null>,
  forwarded: Ref<T> | undefined
) {
  return useCallback(
    (node: T | null) => {
      local.current = node;
      if (typeof forwarded === "function") forwarded(node);
      else if (forwarded) forwarded.current = node;
    },
    [local, forwarded]
  );
}

/** Keeps a Modal mounted until its exit animation has finished. `progress` runs 0 → 1 on the native driver. */
export function usePresence(visible: boolean, duration = 220) {
  const [mounted, setMounted] = useState(visible);
  const progress = useRef(new Animated.Value(0)).current;
  if (visible && !mounted) setMounted(true);

  useEffect(() => {
    if (!mounted) return;
    const animation = Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration,
      easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (finished && !visible) setMounted(false);
    });
    return () => animation.stop();
  }, [visible, mounted, progress, duration]);

  return { mounted, progress };
}
