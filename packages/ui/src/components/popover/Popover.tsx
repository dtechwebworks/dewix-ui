import {
  arrow as arrowMiddleware,
  autoUpdate,
  flip,
  FloatingArrow,
  FloatingFocusManager,
  offset as offsetMiddleware,
  safePolygon,
  shift,
  size as floatingSize,
  useClick,
  useDismiss,
  useFloating,
  useFocus,
  useHover,
  useInteractions,
  useMergeRefs,
  useRole,
  type FloatingContext,
  type Placement
} from "@floating-ui/react";
import {
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject
} from "react";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  POPOVER_BASE_CLASSES,
  POPOVER_SIZE_CLASSES,
  POPOVER_VARIANT_CLASSES
} from "./Popover.styles.js";
import type {
  PopoverAlign,
  PopoverPlacement,
  PopoverProps,
  PopoverSize,
  PopoverTriggerMode,
  PopoverVariant
} from "./Popover.types.js";
import { ThemedPortal } from "../../theme/ThemedPortal.js";

interface PopoverTriggerProps {
  children: ReactElement;
}

interface PopoverContentProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

const POPOVER_THEME_VARS = [
  "--dewix-color-background",
  "--dewix-color-surface",
  "--dewix-color-text",
  "--dewix-color-text-muted",
  "--dewix-color-border",
  "--dewix-color-primary",
  "--dewix-color-primary-foreground",
  "--dewix-radius-sm",
  "--dewix-radius-md",
  "--dewix-radius-lg",
  "--dewix-shadow-sm",
  "--dewix-shadow-md",
  "--dewix-shadow-lg",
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
  for (const key of POPOVER_THEME_VARS) {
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
  placement: PopoverPlacement,
  align: PopoverAlign
): Placement {
  if (align === "center") {
    return placement;
  }
  return `${placement}-${align}` as Placement;
}

interface PopoverContextValue {
  isOpen: boolean;
  popoverId: string;
  modal: boolean;
  triggerMode: PopoverTriggerMode;
  variant: PopoverVariant;
  size: PopoverSize;
  arrow: boolean;
  maxWidth: number | string;
  closeOnSelect: boolean;
  className?: string;
  contentClassName?: string;
  rootStyle?: CSSProperties;
  context: FloatingContext;
  actualPlacement: Placement;
  floatingStyles: CSSProperties;
  portalThemeVars: Record<string, string>;
  arrowRef: RefObject<SVGSVGElement | null>;
  referenceNodeRef: RefObject<HTMLElement | null>;
  setReference: (node: HTMLElement | null) => void;
  setFloating: (node: HTMLElement | null) => void;
  getReferenceProps: (
    userProps?: Record<string, unknown>
  ) => Record<string, unknown>;
  getFloatingProps: (
    userProps?: Record<string, unknown>
  ) => Record<string, unknown>;
  closePopover: () => void;
}

const PopoverContext = createContext<PopoverContextValue | null>(null);

function usePopoverContext(componentName: string): PopoverContextValue {
  const ctx = useContext(PopoverContext);
  if (!ctx) {
    throw new Error(`${componentName} must be used within a <Popover> component`);
  }
  return ctx;
}

function PopoverTrigger({ children }: PopoverTriggerProps) {
  const {
    isOpen,
    popoverId,
    setReference,
    referenceNodeRef,
    getReferenceProps
  } = usePopoverContext("Popover.Trigger");

  if (!isValidElement(children)) {
    throw new Error("Popover.Trigger requires a single valid React element child");
  }

  const childProps = children.props as HTMLAttributes<HTMLElement> & {
    ref?: Ref<HTMLElement>;
  };
  const mergedRef = useMergeRefs([
    setReference,
    referenceNodeRef,
    childProps.ref
  ]);

  const referenceProps = getReferenceProps({
    ...childProps,
    ref: mergedRef,
    "aria-haspopup": childProps["aria-haspopup"] ?? "dialog",
    "aria-expanded": isOpen,
    "aria-controls": isOpen ? popoverId : childProps["aria-controls"]
  } as Record<string, unknown>);

  return cloneElement(children, referenceProps);
}

const PopoverContent = forwardRef<HTMLDivElement, PopoverContentProps>(
  function PopoverContent({ children, className, style, onClick, ...rest }, ref) {
    const {
      isOpen,
      popoverId,
      modal,
      triggerMode,
      variant,
      size,
      arrow,
      maxWidth,
      closeOnSelect,
      className: rootClassName,
      contentClassName,
      rootStyle,
      context,
      actualPlacement,
      floatingStyles,
      portalThemeVars,
      arrowRef,
      setFloating,
      getFloatingProps,
      closePopover
    } = usePopoverContext("Popover.Content");

    const mergedFloatingRef = useMergeRefs([setFloating, ref]);

    if (!isOpen) {
      return null;
    }

    const handleContentClick = (event: MouseEvent<HTMLDivElement>) => {
      onClick?.(event);
      if (!closeOnSelect) return;

      const target = event.target as HTMLElement | null;
      if (
        target?.closest(
          'button, a[href], [role="menuitem"], [role="option"], [data-popover-close]'
        )
      ) {
        closePopover();
      }
    };

    const initialFocus =
      !modal && (triggerMode === "hover" || triggerMode === "focus") ? -1 : 0;

    return (
      <ThemedPortal>
        <FloatingFocusManager
          context={context}
          modal={modal}
          returnFocus
          initialFocus={initialFocus}
        >
          <div
            ref={mergedFloatingRef}
            data-placement={actualPlacement}
            style={{
              ...portalThemeVars,
              ...floatingStyles,
              maxWidth:
                typeof maxWidth === "number" ? `${maxWidth}px` : maxWidth,
              ...rootStyle,
              ...style
            }}
            className={cn(
              POPOVER_BASE_CLASSES,
              POPOVER_VARIANT_CLASSES[variant],
              POPOVER_SIZE_CLASSES[size],
              rootClassName,
              contentClassName,
              className
            )}
            {...getFloatingProps({
              ...rest,
              onClick: handleContentClick
            })}
            id={popoverId}
            aria-modal={modal ? "true" : undefined}
          >
            {children}
            {arrow && (
              <FloatingArrow
                ref={arrowRef}
                context={context}
                fill="var(--dewix-color-background, #ffffff)"
                stroke="var(--dewix-color-border, #e2e8f0)"
                strokeWidth={1}
              />
            )}
          </div>
        </FloatingFocusManager>
      </ThemedPortal>
    );
  }
);

PopoverContent.displayName = "Popover.Content";

interface PopoverCompoundComponent {
  (props: PopoverProps): ReactElement;
  Trigger: typeof PopoverTrigger;
  Content: typeof PopoverContent;
  displayName?: string;
}

/**
 * Accessible, Floating UI-powered `Popover` using `trigger` and `content` props.
 */
function PopoverRoot({
  children,
  trigger,
  content,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  placement = "bottom",
  align = "center",
  triggerMode = "click",
  offset = 8,
  variant = "default",
  size = "md",
  arrow = false,
  closeOnOutsideClick = true,
  closeOnEscape = true,
  closeOnSelect = false,
  modal = false,
  disabled = false,
  matchTriggerWidth = false,
  maxWidth = 320,
  className,
  contentClassName,
  id,
  style,
  onOpenAutoFocus,
  onCloseAutoFocus,
  ...rest
}: PopoverProps) {
  const generatedId = useId();
  const popoverId = id ?? generatedId;
  const arrowRef = useRef<SVGSVGElement | null>(null);
  const referenceNodeRef = useRef<HTMLElement | null>(null);

  const [uncontrolledOpen, setUncontrolledOpen] = useState(
    disabled ? false : defaultOpen
  );
  const isControlled = controlledOpen !== undefined;
  const isOpen = disabled
    ? false
    : isControlled
      ? controlledOpen
      : uncontrolledOpen;

  const prevOpenRef = useRef(isOpen);

  useEffect(() => {
    const prevOpen = prevOpenRef.current;
    prevOpenRef.current = isOpen;

    if (!prevOpen && isOpen && onOpenAutoFocus) {
      onOpenAutoFocus(new Event("popover.openAutoFocus", { cancelable: true }));
    } else if (prevOpen && !isOpen && onCloseAutoFocus) {
      onCloseAutoFocus(
        new Event("popover.closeAutoFocus", { cancelable: true })
      );
    }
  }, [isOpen, onOpenAutoFocus, onCloseAutoFocus]);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (disabled && nextOpen) {
        return;
      }
      if (!isControlled) {
        setUncontrolledOpen(nextOpen);
      }
      if (nextOpen !== isOpen) {
        onOpenChange?.(nextOpen);
      }
    },
    [disabled, isControlled, isOpen, onOpenChange]
  );

  const closePopover = useCallback(() => {
    handleOpenChange(false);
  }, [handleOpenChange]);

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
        ...(matchTriggerWidth
          ? [
              floatingSize({
                apply({ rects, elements }) {
                  elements.floating.style.width = `${rects.reference.width}px`;
                }
              })
            ]
          : []),
        ...(arrow ? [arrowMiddleware({ element: arrowRef })] : [])
      ]
    });

  const isManual = triggerMode === "manual";
  const click = useClick(context, {
    enabled: !disabled && !isManual && triggerMode === "click"
  });
  const hover = useHover(context, {
    enabled: !disabled && !isManual && triggerMode === "hover",
    move: false,
    delay: { open: 100, close: 150 },
    handleClose: safePolygon()
  });
  const focus = useFocus(context, {
    enabled: !disabled && !isManual && triggerMode === "focus"
  });
  const dismiss = useDismiss(context, {
    enabled: !disabled && !isManual,
    outsidePress: closeOnOutsideClick,
    escapeKey: closeOnEscape
  });
  const role = useRole(context, { role: "dialog" });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    click,
    hover,
    focus,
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

  const { styleProps } = extractStyleProps(rest as Record<string, unknown>);
  const rootStyle = resolveStyleProps(styleProps, style);

  const ctxValue: PopoverContextValue = {
    isOpen,
    popoverId,
    modal,
    triggerMode,
    variant,
    size,
    arrow,
    maxWidth,
    closeOnSelect,
    className,
    contentClassName,
    rootStyle,
    context,
    actualPlacement,
    floatingStyles: floatingStyles as CSSProperties,
    portalThemeVars,
    arrowRef,
    referenceNodeRef,
    setReference: refs.setReference,
    setFloating: refs.setFloating,
    getReferenceProps,
    getFloatingProps,
    closePopover
  };

  return (
    <PopoverContext.Provider value={ctxValue}>
      {children ? (
        children
      ) : (
        <>
          {trigger && <PopoverTrigger>{trigger}</PopoverTrigger>}
          {content !== undefined && content !== null && (
            <PopoverContent>{content}</PopoverContent>
          )}
        </>
      )}
    </PopoverContext.Provider>
  );
}

export const Popover = PopoverRoot;
