import {
  createContext,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Platform, StatusBar, StyleSheet, View } from "react-native";
import { useScopedTheme } from "../../utils/hooks";
import type { ThemeProp } from "../../utils/types";
import { Toast } from "./Toast";
import type {
  ToastApi,
  ToastOptions,
  ToastPosition,
  ToastVariant,
} from "./Toast.types";

export interface ToastProviderProps {
  children: ReactNode;
  position?: ToastPosition;
  maxVisible?: number;
  topOffset?: number;
  bottomOffset?: number;
  theme?: ThemeProp;
}

interface ToastItem extends ToastOptions {
  id: string;
  visible: boolean;
}

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({
  children,
  position = "top",
  maxVisible = 3,
  topOffset = Platform.OS === "ios" ? 56 : (StatusBar.currentHeight ?? 24) + 8,
  bottomOffset = Platform.OS === "ios" ? 36 : 24,
  theme: themeProp,
}: ToastProviderProps) {
  const { theme } = useScopedTheme(themeProp);
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const api = useMemo<ToastApi>(() => {
    const show = (options: ToastOptions) => {
      const id = `toast-${++nextId.current}`;
      setItems((list) => {
        const next = [...list, { ...options, id, visible: true }];
        const overflow = next.filter((t) => t.visible).length - maxVisible;
        let hidden = 0;
        return next.map((t) =>
          t.visible && hidden < overflow
            ? (hidden++, { ...t, visible: false })
            : t
        );
      });
      return id;
    };
    const short =
      (variant: ToastVariant) =>
      (message: string, options?: Omit<ToastOptions, "message" | "variant">) =>
        show({ ...options, message, variant });
    return {
      show,
      info: short("info"),
      success: short("success"),
      warning: short("warning"),
      error: short("error"),
      dismiss: (id) =>
        setItems((list) =>
          list.map((t) => (t.id === id ? { ...t, visible: false } : t))
        ),
      dismissAll: () =>
        setItems((list) => list.map((t) => ({ ...t, visible: false }))),
    };
  }, [maxVisible]);

  const stack = (edge: ToastPosition) => (
    <View
      pointerEvents="box-none"
      style={[
        styles.stack,
        {
          zIndex: theme.zIndex.toast,
          paddingHorizontal: theme.spacing.md,
          gap: theme.spacing.sm,
        },
        edge === "top" ? { top: topOffset } : { bottom: bottomOffset },
      ]}
    >
      {items
        .filter((t) => (t.position ?? position) === edge)
        .map(({ id, ...item }) => (
          <Toast
            key={id}
            {...item}
            position={edge}
            theme={themeProp}
            onDismiss={() =>
              setItems((list) => list.filter((t) => t.id !== id))
            }
          />
        ))}
    </View>
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {stack("top")}
      {stack("bottom")}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const api = useContext(ToastContext);
  if (!api) throw new Error("useToast must be used inside <ToastProvider>");
  return api;
}

const styles = StyleSheet.create({
  stack: { position: "absolute", left: 0, right: 0, elevation: 24 },
});
