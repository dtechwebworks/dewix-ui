import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode
} from "react";

import { themeToCssVariables } from "../../styles/css-variables.js";
import { cn } from "../../utils/cn.js";
import { Toast } from "./Toast.js";
import {
  TOAST_POSITION_CLASSES,
  TOAST_VIEWPORT_BASE_CLASSES
} from "./Toast.styles.js";
import type {
  ToastContextValue,
  ToastOptions,
  ToastPromiseMessages,
  ToastProviderProps,
  ToastVariant
} from "./Toast.types.js";
import { ThemedPortal } from "../../theme/ThemedPortal.js";

const TOAST_THEME_VARS = [
  "--dewix-color-background",
  "--dewix-color-surface",
  "--dewix-color-text",
  "--dewix-color-text-muted",
  "--dewix-color-border",
  "--dewix-color-primary",
  "--dewix-color-primary-foreground",
  "--dewix-color-success",
  "--dewix-color-error",
  "--dewix-color-warning",
  "--dewix-color-info",
  "--dewix-radius-sm",
  "--dewix-radius-md",
  "--dewix-radius-lg",
  "--dewix-shadow-lg",
  "--dewix-font-sans",
  "--dewix-z-toast"
] as const;

function readScopedThemeVars(
  element: HTMLElement | null
): Record<string, string> {
  if (!element || typeof window === "undefined") {
    return {};
  }
  const computed = window.getComputedStyle(element);
  const vars: Record<string, string> = {};
  for (const key of TOAST_THEME_VARS) {
    let val = "";
    let node: HTMLElement | null = element;
    while (node && !val) {
      val = node.style.getPropertyValue(key).trim();
      node = node.parentElement;
    }
    if (!val) {
      val = computed.getPropertyValue(key).trim();
    }
    if (val) {
      vars[key] = val;
    }
  }
  return vars;
}

function normalizeToastOptions(
  input: ToastOptions | ReactNode,
  fallbackVariant: ToastVariant = "default"
): ToastOptions {
  if (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input) &&
    ("title" in input ||
      "description" in input ||
      "content" in input ||
      "variant" in input ||
      "id" in input ||
      "duration" in input ||
      "action" in input)
  ) {
    const opts = input as ToastOptions;
    return { ...opts, variant: opts.variant ?? fallbackVariant };
  }
  return { title: input as ReactNode, variant: fallbackVariant };
}

interface ManagedToast extends ToastOptions {
  id: string;
  open: boolean;
}

export const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({
  children,
  position = "bottom-right",
  maxVisible = 5,
  defaultDuration = 5000,
  closable = true,
  pauseOnHover = true,
  pauseOnFocus = true,
  animation = "slide",
  animationDuration = 200,
  easing = "ease-out",
  containerClassName,
  containerStyle,
  theme,
  portalContainer
}: ToastProviderProps) {
  const [visibleToasts, setVisibleToasts] = useState<ManagedToast[]>([]);
  const [queuedToasts, setQueuedToasts] = useState<ManagedToast[]>([]);
  const idCounterRef = useRef(0);
  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const mountedRef = useRef(true);
  const [portalThemeVars, setPortalThemeVars] = useState<
    Record<string, string>
  >({});

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (theme === undefined) {
      setPortalThemeVars(readScopedThemeVars(anchorRef.current));
    }
  }, [theme, visibleToasts.length]);

  const providerThemeVars = useMemo(
    () => (theme ? (themeToCssVariables(theme) as CSSProperties) : undefined),
    [theme]
  );

  const limit = Math.max(1, maxVisible);

  const show = useCallback(
    (input: ToastOptions | ReactNode): string => {
      const opts = normalizeToastOptions(input);
      const id = opts.id ?? `dewix-toast-${++idCounterRef.current}`;
      const newToast: ManagedToast = {
        ...opts,
        id,
        open: true
      };

      setVisibleToasts((prevVisible) => {
        const activeCount = prevVisible.filter((t) => t.open).length;
        if (activeCount < limit) {
          return [...prevVisible, newToast];
        }
        setQueuedToasts((prevQueue) => [...prevQueue, newToast]);
        return prevVisible;
      });

      return id;
    },
    [limit]
  );

  const update = useCallback((id: string, options: ToastOptions) => {
    setVisibleToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...options, id, open: true } : t))
    );
    setQueuedToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...options, id, open: true } : t))
    );
  }, []);

  const dismiss = useCallback((id?: string) => {
    if (id === undefined) {
      setVisibleToasts((prev) => {
        const lastOpenIdx = [...prev].reverse().findIndex((t) => t.open);
        if (lastOpenIdx === -1) return prev;
        const targetIdx = prev.length - 1 - lastOpenIdx;
        return prev.map((t, i) => (i === targetIdx ? { ...t, open: false } : t));
      });
      return;
    }

    setVisibleToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, open: false } : t))
    );
    setQueuedToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const dismissAll = useCallback(() => {
    setQueuedToasts([]);
    setVisibleToasts((prev) => prev.map((t) => ({ ...t, open: false })));
  }, []);

  const handleExited = useCallback(
    (id: string) => {
      if (!mountedRef.current) return;
      setVisibleToasts((prevVisible) => {
        const remaining = prevVisible.filter((t) => t.id !== id);
        setQueuedToasts((prevQueue) => {
          if (prevQueue.length === 0) return prevQueue;
          const activeCount = remaining.filter((t) => t.open).length;
          if (activeCount >= limit) return prevQueue;
          const [next, ...rest] = prevQueue;
          if (next) {
            setVisibleToasts((curr) =>
              curr.some((t) => t.id === next.id) ? curr : [...curr, next]
            );
          }
          return rest;
        });
        return remaining;
      });
    },
    [limit]
  );

  const success = useCallback(
    (message: ReactNode, options?: Omit<ToastOptions, "variant">) =>
      show({ ...normalizeToastOptions(message, "success"), ...options, variant: "success" }),
    [show]
  );

  const error = useCallback(
    (message: ReactNode, options?: Omit<ToastOptions, "variant">) =>
      show({ ...normalizeToastOptions(message, "error"), ...options, variant: "error" }),
    [show]
  );

  const warning = useCallback(
    (message: ReactNode, options?: Omit<ToastOptions, "variant">) =>
      show({ ...normalizeToastOptions(message, "warning"), ...options, variant: "warning" }),
    [show]
  );

  const info = useCallback(
    (message: ReactNode, options?: Omit<ToastOptions, "variant">) =>
      show({ ...normalizeToastOptions(message, "info"), ...options, variant: "info" }),
    [show]
  );

  const loading = useCallback(
    (message: ReactNode, options?: Omit<ToastOptions, "variant">) =>
      show({
        duration: 0,
        ...normalizeToastOptions(message, "loading"),
        ...options,
        variant: "loading"
      }),
    [show]
  );

  const promise = useCallback(
    <T,>(
      targetPromise: Promise<T>,
      messages: ToastPromiseMessages<T>,
      options?: Omit<ToastOptions, "variant">
    ): Promise<T> => {
      const loadingOpts = normalizeToastOptions(messages.loading, "loading");
      const id = show({
        ...options,
        ...loadingOpts,
        variant: "loading",
        duration: 0
      });

      targetPromise.then(
        (data) => {
          if (!mountedRef.current) return;
          const rawSuccess =
            typeof messages.success === "function"
              ? messages.success(data)
              : messages.success;
          const successOpts = normalizeToastOptions(rawSuccess, "success");
          update(id, {
            ...options,
            ...successOpts,
            variant: "success",
            duration: successOpts.duration ?? options?.duration ?? defaultDuration
          });
        },
        (err) => {
          if (!mountedRef.current) return;
          const rawError =
            typeof messages.error === "function"
              ? messages.error(err)
              : messages.error;
          const errorOpts = normalizeToastOptions(rawError, "error");
          update(id, {
            ...options,
            ...errorOpts,
            variant: "error",
            duration: errorOpts.duration ?? options?.duration ?? defaultDuration
          });
        }
      );

      return targetPromise;
    },
    [defaultDuration, show, update]
  );

  const ctxValue: ToastContextValue = useMemo(
    () => ({
      show,
      success,
      error,
      warning,
      info,
      loading,
      update,
      dismiss,
      dismissAll,
      promise
    }),
    [
      dismiss,
      dismissAll,
      error,
      info,
      loading,
      promise,
      show,
      success,
      update,
      warning
    ]
  );

  return (
    <ToastContext.Provider value={ctxValue}>
      <span ref={anchorRef} className="hidden" aria-hidden="true" />
      {children}
      {visibleToasts.length > 0 && (
        <ThemedPortal root={portalContainer}>
          <div
            data-toast-viewport="true"
            data-position={position}
            data-queued-count={queuedToasts.length}
            data-dewix-theme={theme?.name}
            data-dewix-mode={theme?.mode}
            style={{ ...(providerThemeVars ?? portalThemeVars), ...containerStyle }}
            className={cn(
              TOAST_VIEWPORT_BASE_CLASSES,
              TOAST_POSITION_CLASSES[position],
              containerClassName
            )}
          >
            {visibleToasts.map((toastItem) => {
              const resolvedDuration =
                toastItem.duration !== undefined
                  ? toastItem.duration
                  : toastItem.variant === "loading"
                    ? 0
                    : defaultDuration;

              return (
                <Toast
                  key={toastItem.id}
                  id={toastItem.id}
                  open={toastItem.open}
                  onOpenChange={(nextOpen) => {
                    if (!nextOpen) {
                      toastItem.onClose?.();
                      dismiss(toastItem.id);
                    }
                  }}
                  onExited={() => handleExited(toastItem.id)}
                  variant={toastItem.variant}
                  title={toastItem.title}
                  description={toastItem.description}
                  content={toastItem.content}
                  startIcon={toastItem.startIcon}
                  icon={toastItem.icon}
                  closable={toastItem.closable ?? closable}
                  duration={resolvedDuration}
                  pauseOnHover={pauseOnHover}
                  pauseOnFocus={pauseOnFocus}
                  action={toastItem.action}
                  secondaryAction={toastItem.secondaryAction}
                  animation={animation}
                  animationDuration={animationDuration}
                  easing={easing}
                  position={position}
                  theme={toastItem.theme}
                  color={toastItem.color}
                  background={toastItem.background}
                  borderColor={toastItem.borderColor}
                  radius={toastItem.radius}
                  padding={toastItem.padding}
                  fontSize={toastItem.fontSize}
                  shadow={toastItem.shadow}
                  width={toastItem.width}
                  maxWidth={toastItem.maxWidth}
                  className={toastItem.className}
                  style={toastItem.style}
                />
              );
            })}
          </div>
        </ThemedPortal>
      )}
    </ToastContext.Provider>
  );
}
