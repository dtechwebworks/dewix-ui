import {
  arrow as arrowMiddleware,
  autoUpdate,
  flip,
  FloatingArrow,
  offset as offsetMiddleware,
  safePolygon,
  shift,
  useClick,
  useDismiss,
  useFloating,
  useFocus,
  useHover,
  useInteractions,
  useMergeRefs,
  useRole,
  type Placement
} from "@floating-ui/react";
import {
  cloneElement,
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type Ref
} from "react";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  TOOLTIP_BASE_CLASSES,
  TOOLTIP_SIZE_CLASSES,
  TOOLTIP_VARIANT_CLASSES
} from "./Tooltip.styles.js";
import type {
  TooltipAlign,
  TooltipPlacement,
  TooltipProps,
  TooltipVariant
} from "./Tooltip.types.js";
import { ThemedPortal } from "../../theme/ThemedPortal.js";

const TOOLTIP_THEME_VARS = [
  "--dewix-color-surface",
  "--dewix-color-text",
  "--dewix-color-border",
  "--dewix-radius-md",
  "--dewix-shadow-md",
  "--dewix-font-sans",
  "--dewix-z-popover"
] as const;

function readScopedThemeVars(
  element: HTMLElement | null
): Record<string, string> {
  if (!element || typeof window === "undefined") {
    return {};
  }
  const computed = window.getComputedStyle(element);
  const vars: Record<string, string> = {};
  for (const key of TOOLTIP_THEME_VARS) {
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

function resolvePlacement(
  placement: TooltipPlacement,
  align: TooltipAlign
): Placement {
  if (align === "center") {
    return placement;
  }
  return `${placement}-${align}` as Placement;
}

function resolveArrowFill(variant: TooltipVariant): string {
  switch (variant) {
    case "light":
      return "var(--dewix-tooltip-light-bg, #ffffff)";
    case "auto":
      return "var(--dewix-color-surface, #f8fafc)";
    case "dark":
    default:
      return "var(--dewix-tooltip-dark-bg, #0f172b)";
  }
}

/**
 * Accessible, Floating UI-powered `Tooltip` supporting hover, focus, and click triggers.
 */
export const Tooltip = forwardRef<HTMLElement, TooltipProps>(function Tooltip(
  {
    children,
    content,
    placement = "top",
    align = "center",
    trigger = "hover-focus",
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    delay = 300,
    closeDelay = 100,
    disabled = false,
    variant = "dark",
    size = "md",
    arrow = true,
    offset = 8,
    maxWidth = 280,
    interactive = false,
    id,
    className,
    style,
    onEscape,
    ...rest
  },
  forwardedRef
) {
  const generatedId = useId();
  const tooltipId = id ?? generatedId;
  const arrowRef = useRef<SVGSVGElement | null>(null);
  const referenceNodeRef = useRef<HTMLElement | null>(null);

  const [uncontrolledOpen, setUncontrolledOpen] = useState(
    disabled ? false : defaultOpen
  );
  const isControlled = controlledOpen !== undefined;
  const hasContent =
    content !== undefined && content !== null && content !== false;
  const isOpen =
    disabled || !hasContent
      ? false
      : isControlled
        ? controlledOpen
        : uncontrolledOpen;

  const handleOpenChange = useCallback(
    (nextOpen: boolean, _event?: Event, reason?: string) => {
      if (disabled && nextOpen) {
        return;
      }
      if (!nextOpen && reason === "escape-key") {
        onEscape?.();
      }
      if (!isControlled) {
        setUncontrolledOpen(nextOpen);
      }
      if (nextOpen !== isOpen) {
        onOpenChange?.(nextOpen);
      }
    },
    [disabled, isControlled, isOpen, onEscape, onOpenChange]
  );

  const { refs, floatingStyles, context, placement: actualPlacement } =
    useFloating({
      open: isOpen,
      onOpenChange: handleOpenChange,
      placement: resolvePlacement(placement, align),
      whileElementsMounted: autoUpdate,
      middleware: [
        offsetMiddleware(offset),
        flip(),
        shift({ padding: 8 }),
        ...(arrow ? [arrowMiddleware({ element: arrowRef })] : [])
      ]
    });

  const hoverEnabled =
    !disabled && (trigger === "hover" || trigger === "hover-focus");
  const focusEnabled =
    !disabled && (trigger === "focus" || trigger === "hover-focus");
  const clickEnabled = !disabled && trigger === "click";

  const hover = useHover(context, {
    enabled: hoverEnabled,
    move: false,
    delay: { open: delay, close: closeDelay },
    handleClose: interactive ? safePolygon() : undefined
  });
  const focus = useFocus(context, { enabled: focusEnabled });
  const click = useClick(context, { enabled: clickEnabled });
  const dismiss = useDismiss(context, { enabled: !disabled, escapeKey: true });
  const role = useRole(context, { role: "tooltip" });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    hover,
    focus,
    click,
    dismiss,
    role
  ]);

  const [portalThemeVars, setPortalThemeVars] = useState<
    Record<string, string>
  >({});

  useEffect(() => {
    if (isOpen) {
      setPortalThemeVars(readScopedThemeVars(referenceNodeRef.current));
    }
  }, [isOpen]);

  const childProps = children.props as HTMLAttributes<HTMLElement> & {
    ref?: Ref<HTMLElement>;
  };
  const mergedRef = useMergeRefs([
    refs.setReference,
    referenceNodeRef,
    childProps.ref,
    forwardedRef
  ]);

  const referenceProps = getReferenceProps({
    ...childProps,
    ref: mergedRef,
    "aria-describedby":
      [childProps["aria-describedby"], isOpen ? tooltipId : undefined]
        .filter(Boolean)
        .join(" ") || undefined
  } as Record<string, unknown>);

  const { styleProps } = extractStyleProps(rest as Record<string, unknown>);
  const resolvedSurfaceStyle = resolveStyleProps(styleProps, style);

  return (
    <>
      {cloneElement(children, referenceProps)}
      {isOpen && (
        <ThemedPortal>
          <div
            ref={refs.setFloating}
            data-placement={actualPlacement}
            style={{
              ...portalThemeVars,
              ...(floatingStyles as CSSProperties),
              maxWidth: typeof maxWidth === "number" ? `${maxWidth}px` : maxWidth,
              pointerEvents: interactive ? "auto" : "none",
              ...resolvedSurfaceStyle
            }}
            className={cn(
              TOOLTIP_BASE_CLASSES,
              TOOLTIP_VARIANT_CLASSES[variant],
              TOOLTIP_SIZE_CLASSES[size],
              className
            )}
            {...getFloatingProps()}
            id={tooltipId}
          >
            {content}
            {arrow && (
              <FloatingArrow
                ref={arrowRef}
                context={context}
                fill={resolveArrowFill(variant)}
                stroke={
                  variant === "light" || variant === "auto"
                    ? "var(--dewix-color-border, #e2e8f0)"
                    : undefined
                }
                strokeWidth={variant === "light" || variant === "auto" ? 1 : 0}
              />
            )}
          </div>
        </ThemedPortal>
      )}
    </>
  );
});
