import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type RefObject,
  type TransitionEvent as ReactTransitionEvent
} from "react";
import { useMergeRefs } from "@floating-ui/react";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  ACCORDION_BADGE_CLASSES,
  ACCORDION_CONTENT_INNER_SIZE_CLASSES,
  ACCORDION_INDICATOR_CLASSES,
  ACCORDION_ITEM_VARIANT_CLASSES,
  ACCORDION_RADIUS_CLASSES,
  ACCORDION_ROOT_VARIANT_CLASSES,
  ACCORDION_SUBTITLE_CLASSES,
  ACCORDION_TRIGGER_BASE_CLASSES,
  ACCORDION_TRIGGER_SIZE_CLASSES,
  ACCORDION_TRIGGER_VARIANT_CLASSES
} from "./Accordion.styles.js";
import type {
  AccordionContentProps,
  AccordionItemProps,
  AccordionProps,
  AccordionRadius,
  AccordionSize,
  AccordionTriggerProps,
  AccordionType,
  AccordionVariant
} from "./Accordion.types.js";

const PRESET_ACCORDION_RADII = new Set<string>(["none", "sm", "md", "lg"]);

function prefersReducedMotion(): boolean {
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function"
  ) {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  return false;
}

interface AccordionContextValue {
  baseId: string;
  type: AccordionType;
  expandedValues: string[];
  toggleItem: (value: string) => void;
  registerItem: (value: string) => void;
  unregisterItem: (value: string) => void;
  variant: AccordionVariant;
  size: AccordionSize;
  radius: AccordionRadius | CSSProperties["borderRadius"];
  disabled: boolean;
  duration: number;
  lazyMount: boolean;
  keepMounted: boolean;
  indicator?: ReactNode;
  rootRef: RefObject<HTMLDivElement | null>;
}

const AccordionContext = createContext<AccordionContextValue | null>(null);

function useAccordionContext(componentName: string): AccordionContextValue {
  const ctx = useContext(AccordionContext);
  if (!ctx) {
    throw new Error(
      `${componentName} must be used within an <Accordion> component`
    );
  }
  return ctx;
}

interface AccordionItemContextValue {
  value: string;
  isOpen: boolean;
  isDisabled: boolean;
  triggerId: string;
  contentId: string;
}

const AccordionItemContext = createContext<AccordionItemContextValue | null>(
  null
);

function useAccordionItemContext(
  componentName: string
): AccordionItemContextValue {
  const ctx = useContext(AccordionItemContext);
  if (!ctx) {
    throw new Error(
      `${componentName} must be used within an AccordionItem context`
    );
  }
  return ctx;
}

const AccordionItem = forwardRef<HTMLDivElement, AccordionItemProps>(
  function AccordionItem(
    { value, disabled: itemDisabled = false, children, className, ...rest },
    ref
  ) {
    const {
      baseId,
      expandedValues,
      registerItem,
      unregisterItem,
      variant,
      radius,
      disabled: rootDisabled
    } = useAccordionContext("Accordion.Item");

    useEffect(() => {
      registerItem(value);
      return () => unregisterItem(value);
    }, [registerItem, unregisterItem, value]);

    const isOpen = expandedValues.includes(value);
    const isDisabled = rootDisabled || itemDisabled;
    const triggerId = `${baseId}-trigger-${value}`;
    const contentId = `${baseId}-content-${value}`;

    const ctxValue: AccordionItemContextValue = useMemo(
      () => ({
        value,
        isOpen,
        isDisabled,
        triggerId,
        contentId
      }),
      [value, isOpen, isDisabled, triggerId, contentId]
    );

    const isPresetRadius =
      typeof radius === "string" && PRESET_ACCORDION_RADII.has(radius);

    return (
      <AccordionItemContext.Provider value={ctxValue}>
        <div
          ref={ref}
          data-state={isOpen ? "open" : "closed"}
          data-disabled={isDisabled ? "true" : undefined}
          style={
            !isPresetRadius && (variant === "separated" || variant === "ghost")
              ? { borderRadius: radius }
              : undefined
          }
          className={cn(
            ACCORDION_ITEM_VARIANT_CLASSES[variant],
            isPresetRadius &&
              (variant === "separated" || variant === "ghost") &&
              ACCORDION_RADIUS_CLASSES[radius as AccordionRadius],
            className
          )}
          {...rest}
        >
          {children}
        </div>
      </AccordionItemContext.Provider>
    );
  }
);
AccordionItem.displayName = "Accordion.Item";

const AccordionTrigger = forwardRef<HTMLButtonElement, AccordionTriggerProps>(
  function AccordionTrigger(
    {
      children,
      startIcon,
      endIcon,
      indicator: itemIndicator,
      hideIndicator = false,
      badge,
      subtitle,
      headingLevel = "h3",
      className,
      onClick,
      onKeyDown,
      ...rest
    },
    ref
  ) {
    const {
      toggleItem,
      variant,
      size,
      duration,
      indicator: rootIndicator,
      rootRef
    } = useAccordionContext("Accordion.Trigger");
    const { value, isOpen, isDisabled, triggerId, contentId } =
      useAccordionItemContext("Accordion.Trigger");

    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const mergedRef = useMergeRefs([triggerRef, ref]);

    const handleClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (event.defaultPrevented || isDisabled) return;
      toggleItem(value);
    };

    const handleKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;

      const rootEl = rootRef.current;
      if (!rootEl) return;

      const triggers = Array.from(
        rootEl.querySelectorAll<HTMLButtonElement>(
          '[data-accordion-trigger="true"]'
        )
      ).filter(
        (btn) =>
          btn.closest('[data-accordion-root="true"]') === rootEl &&
          !btn.disabled &&
          btn.getAttribute("aria-disabled") !== "true"
      );

      if (triggers.length === 0) return;

      const currentIndex = triggers.findIndex(
        (btn) => btn === triggerRef.current
      );
      if (currentIndex === -1) return;

      let targetIndex: number | null = null;
      if (event.key === "ArrowDown") {
        targetIndex =
          currentIndex < triggers.length - 1 ? currentIndex + 1 : 0;
      } else if (event.key === "ArrowUp") {
        targetIndex =
          currentIndex > 0 ? currentIndex - 1 : triggers.length - 1;
      } else if (event.key === "Home") {
        targetIndex = 0;
      } else if (event.key === "End") {
        targetIndex = triggers.length - 1;
      }

      if (targetIndex !== null) {
        event.preventDefault();
        triggers[targetIndex]?.focus();
      }
    };

    const HeadingTag = headingLevel;
    const resolvedIndicator = itemIndicator ?? rootIndicator;

    return (
      <HeadingTag className="m-0">
        <button
          ref={mergedRef}
          type="button"
          id={triggerId}
          aria-expanded={isOpen}
          aria-controls={contentId}
          aria-disabled={isDisabled || undefined}
          disabled={isDisabled}
          data-accordion-trigger="true"
          data-state={isOpen ? "open" : "closed"}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          className={cn(
            ACCORDION_TRIGGER_BASE_CLASSES,
            ACCORDION_TRIGGER_VARIANT_CLASSES[variant],
            ACCORDION_TRIGGER_SIZE_CLASSES[size],
            className
          )}
          {...rest}
        >
          <span className="flex flex-1 items-center gap-2.5 min-w-0">
            {startIcon && (
              <span
                className="inline-flex shrink-0 items-center"
                aria-hidden="true"
              >
                {startIcon}
              </span>
            )}
            <span className="flex flex-1 flex-col min-w-0">
              <span className="truncate">{children}</span>
              {subtitle && (
                <span className={ACCORDION_SUBTITLE_CLASSES}>{subtitle}</span>
              )}
            </span>
          </span>

          <span className="flex items-center gap-2 shrink-0">
            {badge !== undefined && (
              <span className={ACCORDION_BADGE_CLASSES}>{badge}</span>
            )}
            {endIcon && (
              <span
                className="inline-flex shrink-0 items-center"
                aria-hidden="true"
              >
                {endIcon}
              </span>
            )}
            {!hideIndicator && (
              <span
                aria-hidden="true"
                style={{
                  transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                  transitionDuration: `${duration}ms`
                }}
                className={ACCORDION_INDICATOR_CLASSES}
              >
                {resolvedIndicator ?? (
                  <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
                    <path
                      d="M4 6l4 4 4-4"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </span>
            )}
          </span>
        </button>
      </HeadingTag>
    );
  }
);
AccordionTrigger.displayName = "Accordion.Trigger";

type ContentPhase = "unmounted" | "entering" | "entered" | "exiting";

const AccordionContent = forwardRef<HTMLDivElement, AccordionContentProps>(
  function AccordionContent(
    {
      children,
      keepMounted: itemKeepMounted,
      lazyMount: itemLazyMount,
      className,
      style,
      onTransitionEnd,
      ...rest
    },
    ref
  ) {
    const {
      size,
      duration,
      lazyMount: rootLazyMount,
      keepMounted: rootKeepMounted
    } = useAccordionContext("Accordion.Content");
    const { isOpen, triggerId, contentId } =
      useAccordionItemContext("Accordion.Content");

    const effectiveKeepMounted = itemKeepMounted ?? rootKeepMounted;
    const effectiveLazyMount = itemLazyMount ?? rootLazyMount;
    const effectiveDuration = prefersReducedMotion()
      ? 0
      : Math.max(0, duration);

    const [hasEverOpened, setHasEverOpened] = useState(isOpen);
    const [phase, setPhase] = useState<ContentPhase>(() =>
      isOpen ? "entered" : "unmounted"
    );

    const wrapperRef = useRef<HTMLDivElement | null>(null);
    const mergedRef = useMergeRefs([wrapperRef, ref]);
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

    useEffect(() => {
      if (isOpen && !hasEverOpened) {
        setHasEverOpened(true);
      }
    }, [isOpen, hasEverOpened]);

    useEffect(() => {
      clearMotion();

      if (isOpen) {
        if (effectiveDuration <= 0) {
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

      setPhase((prev) => {
        if (prev === "unmounted") return "unmounted";
        if (effectiveDuration <= 0) return "unmounted";
        return "exiting";
      });

      if (effectiveDuration > 0) {
        exitTimerRef.current = setTimeout(() => {
          exitTimerRef.current = null;
          setPhase("unmounted");
        }, effectiveDuration + 30);
      }

      return clearMotion;
    }, [isOpen, effectiveDuration, clearMotion]);

    const handleTransitionEnd = (
      event: ReactTransitionEvent<HTMLDivElement>
    ) => {
      onTransitionEnd?.(event);
      if (event.target === wrapperRef.current && phase === "exiting") {
        clearMotion();
        setPhase("unmounted");
      }
    };

    if (effectiveLazyMount && !hasEverOpened) {
      return null;
    }

    if (!effectiveKeepMounted && phase === "unmounted") {
      return null;
    }

    const isExpandedVisual = phase === "entered";
    const gridStyle: CSSProperties = {
      display: "grid",
      gridTemplateRows: isExpandedVisual ? "1fr" : "0fr",
      opacity: isExpandedVisual ? 1 : 0,
      transition:
        effectiveDuration > 0
          ? `grid-template-rows ${effectiveDuration}ms ease-out, opacity ${effectiveDuration}ms ease-out`
          : undefined,
      ...style
    };

    return (
      <div
        ref={mergedRef}
        id={contentId}
        role="region"
        aria-labelledby={triggerId}
        aria-hidden={!isOpen || undefined}
        data-state={isOpen ? "open" : "closed"}
        data-phase={phase}
        style={gridStyle}
        onTransitionEnd={handleTransitionEnd}
        className={cn(
          "overflow-hidden",
          !isOpen && "pointer-events-none",
          className
        )}
        {...rest}
      >
        <div className="overflow-hidden min-h-0">
          <div className={ACCORDION_CONTENT_INNER_SIZE_CLASSES[size]}>
            {children}
          </div>
        </div>
      </div>
    );
  }
);
AccordionContent.displayName = "Accordion.Content";

const AccordionRoot = forwardRef<HTMLDivElement, AccordionProps>(
  function Accordion(props, ref) {
    const {
      type = "single",
      items,
      children,
      variant = "default",
      size = "md",
      radius = "md",
      disabled = false,
      duration = 200,
      lazyMount = false,
      keepMounted = true,
      indicator,
      className,
      style,
      id,
      ...rest
    } = props;

    const generatedId = useId();
    const baseId = id ?? generatedId;
    const rootRef = useRef<HTMLDivElement | null>(null);
    const mergedRef = useMergeRefs([rootRef, ref]);

    const isControlled = props.value !== undefined;

    const [uncontrolledSingle, setUncontrolledSingle] = useState<string>(() => {
      if (props.type !== "multiple" && props.defaultValue !== undefined) {
        return props.defaultValue;
      }
      return "";
    });

    const [uncontrolledMultiple, setUncontrolledMultiple] = useState<string[]>(
      () => {
        if (props.type === "multiple" && props.defaultValue !== undefined) {
          return props.defaultValue;
        }
        return [];
      }
    );

    const expandedValues: string[] = useMemo(() => {
      if (props.type === "multiple") {
        return isControlled
          ? (props.value as string[] | undefined) ?? []
          : uncontrolledMultiple;
      }
      const singleVal = isControlled
        ? (props.value as string | undefined) ?? ""
        : uncontrolledSingle;
      return singleVal ? [singleVal] : [];
    }, [isControlled, props.type, props.value, uncontrolledMultiple, uncontrolledSingle]);

    const collapsible =
      props.type === "multiple" ? true : (props.collapsible ?? true);

    const toggleItem = useCallback(
      (itemValue: string) => {
        if (disabled) return;

        if (props.type === "multiple") {
          const exists = expandedValues.includes(itemValue);
          const next = exists
            ? expandedValues.filter((v) => v !== itemValue)
            : [...expandedValues, itemValue];
          if (!isControlled) {
            setUncontrolledMultiple(next);
          }
          (props.onValueChange as ((v: string[]) => void) | undefined)?.(next);
          return;
        }

        const isCurrentlyOpen = expandedValues.includes(itemValue);
        if (isCurrentlyOpen && !collapsible) {
          return;
        }
        const next = isCurrentlyOpen ? "" : itemValue;
        if (!isControlled) {
          setUncontrolledSingle(next);
        }
        (props.onValueChange as ((v: string) => void) | undefined)?.(next);
      },
      [collapsible, disabled, expandedValues, isControlled, props]
    );

    const registeredValuesRef = useRef<Set<string>>(new Set());

    const registerItem = useCallback((itemValue: string) => {
      registeredValuesRef.current.add(itemValue);
    }, []);

    const unregisterItem = useCallback(
      (itemValue: string) => {
        registeredValuesRef.current.delete(itemValue);
        if (isControlled) return;
        if (props.type === "multiple") {
          setUncontrolledMultiple((prev) =>
            prev.includes(itemValue)
              ? prev.filter((v) => v !== itemValue)
              : prev
          );
        } else {
          setUncontrolledSingle((prev) => (prev === itemValue ? "" : prev));
        }
      },
      [isControlled, props.type]
    );

    const ctxValue: AccordionContextValue = {
      baseId,
      type,
      expandedValues,
      toggleItem,
      registerItem,
      unregisterItem,
      variant,
      size,
      radius,
      disabled,
      duration,
      lazyMount,
      keepMounted,
      indicator,
      rootRef
    };

    const isSimpleApi = items !== undefined;
    const isPresetRadius =
      typeof radius === "string" && PRESET_ACCORDION_RADII.has(radius);
    const { styleProps } = extractStyleProps(rest as Record<string, unknown>);
    const mergedStyle = resolveStyleProps(
      {
        ...styleProps,
        ...(isPresetRadius ? {} : { radius })
      },
      style
    );

    return (
      <AccordionContext.Provider value={ctxValue}>
        <div
          ref={mergedRef}
          id={baseId}
          data-accordion-root="true"
          data-variant={variant}
          data-size={size}
          style={mergedStyle}
          className={cn(
            ACCORDION_ROOT_VARIANT_CLASSES[variant],
            isPresetRadius &&
              (variant === "bordered" || variant === "contained") &&
              ACCORDION_RADIUS_CLASSES[radius as AccordionRadius],
            className
          )}
        >
          {isSimpleApi
            ? items.map((item) => (
                <AccordionItem
                  key={item.value}
                  value={item.value}
                  disabled={item.disabled}
                  className={item.className}
                >
                  <AccordionTrigger
                    startIcon={item.startIcon}
                    endIcon={item.endIcon}
                    indicator={item.indicator}
                    badge={item.badge}
                    subtitle={item.subtitle}
                    className={item.triggerClassName}
                  >
                    {item.title}
                  </AccordionTrigger>
                  <AccordionContent className={item.contentClassName}>
                    {item.content}
                  </AccordionContent>
                </AccordionItem>
              ))
            : children}
        </div>
      </AccordionContext.Provider>
    );
  }
);

export const Accordion = AccordionRoot;
Accordion.displayName = "Accordion";
