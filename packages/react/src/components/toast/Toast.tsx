import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent as ReactFocusEvent,
  type ReactNode,
  type TransitionEvent as ReactTransitionEvent
} from "react";
import { useMergeRefs } from "@floating-ui/react";
import { themeToCssVariables } from "../../styles/css-variables.js";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  TOAST_ACTION_BUTTON_CLASSES,
  TOAST_CARD_BASE_CLASSES,
  TOAST_CLOSE_BUTTON_CLASSES,
  TOAST_EASING_VALUES,
  TOAST_ICON_VARIANT_CLASSES,
  TOAST_SECONDARY_ACTION_BUTTON_CLASSES,
  TOAST_VARIANT_CLASSES
} from "./Toast.styles.js";
import type {
  ToastAction,
  ToastAnimation,
  ToastEasing,
  ToastPosition,
  ToastProps,
  ToastVariant
} from "./Toast.types.js";

type ToastPhase = "unmounted" | "entering" | "entered" | "exiting";

function prefersReducedMotion(): boolean {
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function"
  ) {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  return false;
}

function getSlideTransform(position: ToastPosition): string {
  if (position.endsWith("left")) return "translate3d(-16px, 0, 0)";
  if (position.endsWith("right")) return "translate3d(16px, 0, 0)";
  if (position.startsWith("top")) return "translate3d(0, -16px, 0)";
  return "translate3d(0, 16px, 0)";
}

function getToastAnimationStyle(
  animation: ToastAnimation,
  position: ToastPosition,
  phase: ToastPhase,
  duration: number,
  easing: ToastEasing
): CSSProperties {
  if (animation === "none" || duration <= 0) {
    return {};
  }

  const easingCss = TOAST_EASING_VALUES[easing];
  const transition = `opacity ${duration}ms ${easingCss}, transform ${duration}ms ${easingCss}`;

  if (phase === "entered") {
    return {
      opacity: 1,
      transform: "translate3d(0, 0, 0) scale(1)",
      transition
    };
  }

  switch (animation) {
    case "fade":
      return { opacity: 0, transition };
    case "scale":
      return { opacity: 0, transform: "scale(0.95)", transition };
    case "slide":
      return {
        opacity: 0,
        transform: getSlideTransform(position),
        transition
      };
  }
}

function renderVariantIcon(variant: ToastVariant): ReactNode {
  switch (variant) {
    case "success":
      return (
        <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
          <path
            d="M3.5 8.5L6.5 11.5L12.5 4.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "error":
      return (
        <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M8 5v3.5M8 11h.01"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      );
    case "warning":
      return (
        <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
          <path
            d="M8 2.5L14 13H2L8 2.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M8 6.5v3M8 11.25h.01"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "info":
      return (
        <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M8 7.5v4M8 5h.01"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      );
    case "loading":
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 animate-spin">
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="3.5"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v3.5a4.5 4.5 0 00-4.5 4.5H4z"
          />
        </svg>
      );
    case "default":
    default:
      return null;
  }
}

export interface InternalToastProps extends ToastProps {
  /** Internal callback invoked after exit transition completes. */
  onExited?: () => void;
}

export const Toast = forwardRef<HTMLDivElement, InternalToastProps>(
  function Toast(
    {
      open: controlledOpen,
      defaultOpen = true,
      onOpenChange,
      onClose,
      onExited,
      variant = "default",
      title,
      description,
      children,
      content,
      startIcon,
      icon,
      closable = true,
      duration = 0,
      pauseOnHover = true,
      pauseOnFocus = true,
      action,
      secondaryAction,
      animation = "slide",
      animationDuration = 200,
      easing = "ease-out",
      position = "bottom-right",
      theme,
      className,
      style,
      id,
      ...rest
    },
    ref
  ) {
    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
    const isControlled = controlledOpen !== undefined;
    const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

    const effectiveAnimDuration =
      animation === "none" || prefersReducedMotion()
        ? 0
        : Math.max(0, animationDuration);

    const [phase, setPhase] = useState<ToastPhase>(() =>
      isOpen ? "entered" : "unmounted"
    );

    const cardRef = useRef<HTMLDivElement | null>(null);
    const mergedRef = useMergeRefs([cardRef, ref]);
    const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const rafRef = useRef<number | null>(null);

    const clearMotion = useCallback(() => {
      if (exitTimerRef.current !== null) {
        clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
      if (
        rafRef.current !== null &&
        typeof cancelAnimationFrame === "function"
      ) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    }, []);

    const finishExit = useCallback(() => {
      clearMotion();
      setPhase("unmounted");
      onExited?.();
    }, [clearMotion, onExited]);

    useEffect(() => {
      clearMotion();

      if (isOpen) {
        if (effectiveAnimDuration <= 0) {
          setPhase("entered");
          return;
        }
        setPhase((prev) => (prev === "entered" ? "entered" : "entering"));
        if (typeof requestAnimationFrame === "function") {
          rafRef.current = requestAnimationFrame(() => {
            rafRef.current = null;
            setPhase("entered");
          });
        } else {
          exitTimerRef.current = setTimeout(() => {
            exitTimerRef.current = null;
            setPhase("entered");
          }, 0);
        }
        return clearMotion;
      }

      if (effectiveAnimDuration <= 0) {
        setPhase((prev) => {
          if (prev === "unmounted") return "unmounted";
          return "unmounted";
        });
        onExited?.();
        return;
      }

      setPhase((prev) => (prev === "unmounted" ? "unmounted" : "exiting"));
      exitTimerRef.current = setTimeout(() => {
        exitTimerRef.current = null;
        setPhase("unmounted");
        onExited?.();
      }, effectiveAnimDuration + 30);

      return clearMotion;
    }, [isOpen, effectiveAnimDuration, clearMotion, onExited]);

    const dismiss = useCallback(() => {
      if (!isControlled) {
        setUncontrolledOpen(false);
      }
      onOpenChange?.(false);
      onClose?.();
    }, [isControlled, onClose, onOpenChange]);

    // Auto-dismiss timer with pause/resume support
    const autoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const remainingRef = useRef<number>(duration);
    const startedAtRef = useRef<number>(0);
    const isHoveredRef = useRef<boolean>(false);
    const isFocusedRef = useRef<boolean>(false);

    const clearAutoTimer = useCallback(() => {
      if (autoTimerRef.current !== null) {
        clearTimeout(autoTimerRef.current);
        autoTimerRef.current = null;
      }
    }, []);

    const startAutoTimer = useCallback(() => {
      clearAutoTimer();
      if (!isOpen || duration <= 0) return;
      if (isHoveredRef.current || isFocusedRef.current) return;

      const ms = Math.max(0, remainingRef.current);
      startedAtRef.current = Date.now();
      autoTimerRef.current = setTimeout(() => {
        autoTimerRef.current = null;
        dismiss();
      }, ms);
    }, [clearAutoTimer, dismiss, duration, isOpen]);

    const pauseAutoTimer = useCallback(() => {
      if (autoTimerRef.current !== null) {
        const elapsed = Date.now() - startedAtRef.current;
        remainingRef.current = Math.max(0, remainingRef.current - elapsed);
        clearAutoTimer();
      }
    }, [clearAutoTimer]);

    useEffect(() => {
      remainingRef.current = duration;
      if (isOpen && duration > 0) {
        startAutoTimer();
      } else {
        clearAutoTimer();
      }
      return clearAutoTimer;
    }, [clearAutoTimer, duration, isOpen, startAutoTimer, variant, title]);

    const explicitThemeVars = useMemo(
      () =>
        theme ? (themeToCssVariables(theme) as CSSProperties) : undefined,
      [theme]
    );
    const { styleProps } = extractStyleProps(rest as Record<string, unknown>);
    const resolvedCardStyle = resolveStyleProps(styleProps, style);

    if (phase === "unmounted") {
      return null;
    }

    const handleMouseEnter = () => {
      if (!pauseOnHover) return;
      isHoveredRef.current = true;
      pauseAutoTimer();
    };

    const handleMouseLeave = () => {
      if (!pauseOnHover) return;
      isHoveredRef.current = false;
      startAutoTimer();
    };

    const handleFocusCapture = () => {
      if (!pauseOnFocus) return;
      isFocusedRef.current = true;
      pauseAutoTimer();
    };

    const handleBlurCapture = (event: ReactFocusEvent<HTMLDivElement>) => {
      if (!pauseOnFocus) return;
      if (
        event.relatedTarget &&
        cardRef.current?.contains(event.relatedTarget as Node)
      ) {
        return;
      }
      isFocusedRef.current = false;
      startAutoTimer();
    };

    const handleTransitionEnd = (
      event: ReactTransitionEvent<HTMLDivElement>
    ) => {
      if (event.target === cardRef.current && phase === "exiting") {
        finishExit();
      }
    };

    const handleAction = (act: ToastAction) => {
      act.onClick();
      if (act.closeOnClick !== false) {
        dismiss();
      }
    };

    const resolvedIcon =
      icon !== undefined
        ? icon
        : startIcon !== undefined
          ? startIcon
          : renderVariantIcon(variant);

    const bodyContent = children ?? content;
    const isError = variant === "error";
    const animStyle = getToastAnimationStyle(
      animation,
      position,
      phase,
      effectiveAnimDuration,
      easing
    );

    return (
      <div
        ref={mergedRef}
        id={id}
        role={isError ? "alert" : "status"}
        aria-live={isError ? "assertive" : "polite"}
        aria-atomic="true"
        data-state={phase}
        data-variant={variant}
        data-dewix-theme={theme?.name}
        data-dewix-mode={theme?.mode}
        style={{ ...explicitThemeVars, ...animStyle, ...resolvedCardStyle }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocusCapture={handleFocusCapture}
        onBlurCapture={handleBlurCapture}
        onTransitionEnd={handleTransitionEnd}
        className={cn(
          TOAST_CARD_BASE_CLASSES,
          TOAST_VARIANT_CLASSES[variant],
          className
        )}
      >
        {resolvedIcon && (
          <span
            aria-hidden="true"
            className={cn(
              "mt-0.5 inline-flex shrink-0 items-center justify-center",
              TOAST_ICON_VARIANT_CLASSES[variant]
            )}
          >
            {resolvedIcon}
          </span>
        )}

        <div className="flex flex-1 flex-col gap-1 min-w-0">
          {title && (
            <div className="text-dewix-sm font-semibold text-text leading-5">
              {title}
            </div>
          )}
          {description && (
            <div className="text-dewix-xs text-text-muted leading-4">
              {description}
            </div>
          )}
          {bodyContent && (
            <div className="text-dewix-sm text-text">{bodyContent}</div>
          )}

          {(action || secondaryAction) && (
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              {action && (
                <button
                  type="button"
                  aria-label={action.ariaLabel}
                  onClick={() => handleAction(action)}
                  className={TOAST_ACTION_BUTTON_CLASSES}
                >
                  {action.label}
                </button>
              )}
              {secondaryAction && (
                <button
                  type="button"
                  aria-label={secondaryAction.ariaLabel}
                  onClick={() => handleAction(secondaryAction)}
                  className={TOAST_SECONDARY_ACTION_BUTTON_CLASSES}
                >
                  {secondaryAction.label}
                </button>
              )}
            </div>
          )}
        </div>

        {closable && (
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={dismiss}
            className={TOAST_CLOSE_BUTTON_CLASSES}
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className="h-3.5 w-3.5"
            >
              <path
                d="M4 4l8 8M12 4l-8 8"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </div>
    );
  }
);
