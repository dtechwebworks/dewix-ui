import {
  FloatingFocusManager,
  FloatingNode,
  FloatingOverlay,
  FloatingTree,
  useClick,
  useDismiss,
  useFloating,
  useFloatingNodeId,
  useFloatingParentNodeId,
  useInteractions,
  useMergeRefs,
  useRole,
  type FloatingContext
} from "@floating-ui/react";
import {
  Children,
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
  type TransitionEvent as ReactTransitionEvent
} from "react";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import { Button } from "../button/Button.js";
import {
  DRAWER_BODY_CLASSES,
  DRAWER_CLOSE_BUTTON_CLASSES,
  DRAWER_DESCRIPTION_CLASSES,
  DRAWER_EASING_VALUES,
  DRAWER_FOOTER_CLASSES,
  DRAWER_HEADER_CLASSES,
  DRAWER_HORIZONTAL_SIZE_CLASSES,
  DRAWER_OVERLAY_CLASSES,
  DRAWER_OVERLAY_VARIANT_CLASSES,
  DRAWER_PANEL_BASE_CLASSES,
  DRAWER_PANEL_POSITION_CLASSES,
  DRAWER_POSITION_CONTAINER_CLASSES,
  DRAWER_TITLE_CLASSES,
  DRAWER_VERTICAL_SIZE_CLASSES
} from "./Drawer.styles.js";
import type {
  DrawerAnimation,
  DrawerBackdropAnimation,
  DrawerBodyProps,
  DrawerCloseProps,
  DrawerContentProps,
  DrawerDescriptionProps,
  DrawerEasing,
  DrawerFooterProps,
  DrawerHeaderProps,
  DrawerOverlayVariant,
  DrawerPosition,
  DrawerProps,
  DrawerReducedMotion,
  DrawerSize,
  DrawerTitleProps,
  DrawerTriggerProps
} from "./Drawer.types.js";
import { ThemedPortal } from "../../theme/ThemedPortal.js";

type DrawerPhase = "unmounted" | "entering" | "entered" | "exiting";

const DRAWER_THEME_VARS = [
  "--dewix-color-background",
  "--dewix-color-surface",
  "--dewix-color-text",
  "--dewix-color-text-muted",
  "--dewix-color-border",
  "--dewix-color-primary",
  "--dewix-color-primary-foreground",
  "--dewix-color-secondary",
  "--dewix-color-secondary-foreground",
  "--dewix-color-error",
  "--dewix-color-danger-foreground",
  "--dewix-radius-sm",
  "--dewix-radius-md",
  "--dewix-radius-lg",
  "--dewix-shadow-lg",
  "--dewix-font-sans",
  "--dewix-z-overlay",
  "--dewix-z-modal"
] as const;

function readScopedThemeVars(
  element: HTMLElement | null
): Record<string, string> {
  if (!element || typeof window === "undefined") {
    return {};
  }
  const computed = window.getComputedStyle(element);
  const vars: Record<string, string> = {};
  for (const key of DRAWER_THEME_VARS) {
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

function shouldReduceMotion(policy: DrawerReducedMotion): boolean {
  if (policy === "always") return true;
  if (policy === "never") return false;
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function"
  ) {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  return false;
}

function resolveCssLength(value?: number | string): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === "number" ? `${value}px` : value;
}

function getSlideTransform(position: DrawerPosition): string {
  switch (position) {
    case "left":
      return "translate3d(-100%, 0, 0)";
    case "right":
      return "translate3d(100%, 0, 0)";
    case "top":
      return "translate3d(0, -100%, 0)";
    case "bottom":
      return "translate3d(0, 100%, 0)";
  }
}

function getPanelAnimationStyle(
  animation: DrawerAnimation,
  position: DrawerPosition,
  phase: DrawerPhase,
  duration: number,
  easing: DrawerEasing
): CSSProperties {
  if (animation === "none" || duration <= 0) {
    return {};
  }

  const easingCss = DRAWER_EASING_VALUES[easing];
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

function getBackdropStyle(
  overlay: boolean,
  overlayVariant: DrawerOverlayVariant,
  overlayOpacity: number | undefined,
  backdropAnimation: DrawerBackdropAnimation,
  phase: DrawerPhase,
  duration: number
): CSSProperties {
  const styles: CSSProperties = {};

  if (overlay && overlayOpacity !== undefined) {
    const clamped = Math.max(0, Math.min(1, overlayOpacity));
    if (overlayVariant === "light") {
      styles.backgroundColor = `rgba(255, 255, 255, ${clamped})`;
    } else if (overlayVariant === "dark" || overlayVariant === "blur") {
      styles.backgroundColor = `rgba(0, 0, 0, ${clamped})`;
    }
  }

  if (overlay && backdropAnimation === "fade" && duration > 0) {
    styles.opacity = phase === "entered" ? 1 : 0;
    styles.transition = `opacity ${duration}ms ease-out`;
  }

  return styles;
}

interface DrawerContextValue {
  isOpen: boolean;
  isMounted: boolean;
  phase: DrawerPhase;
  drawerId: string;
  titleId: string;
  descriptionId: string;
  hasTitle: boolean;
  hasDescription: boolean;
  setHasTitle: (value: boolean) => void;
  setHasDescription: (value: boolean) => void;
  position: DrawerPosition;
  size: DrawerSize;
  width?: number | string;
  height?: number | string;
  maxWidth?: number | string;
  maxHeight?: number | string;
  effectiveAnimation: DrawerAnimation;
  effectiveBackdropAnimation: DrawerBackdropAnimation;
  effectiveDuration: number;
  easing: DrawerEasing;
  overlay: boolean;
  overlayVariant: DrawerOverlayVariant;
  overlayOpacity?: number;
  overlayClassName?: string;
  showCloseButton: boolean;
  preventClose: boolean;
  closeOnEscape: boolean;
  modal: boolean;
  initialFocus?: number | RefObject<HTMLElement | null>;
  className?: string;
  contentClassName?: string;
  style?: CSSProperties;
  portalContainer?: HTMLElement | null;
  context: FloatingContext;
  portalThemeVars: Record<string, string>;
  anchorRef: RefObject<HTMLSpanElement | null>;
  setReference: (node: HTMLElement | null) => void;
  setFloating: (node: HTMLElement | null) => void;
  getReferenceProps: (
    userProps?: Record<string, unknown>
  ) => Record<string, unknown>;
  getFloatingProps: (
    userProps?: Record<string, unknown>
  ) => Record<string, unknown>;
  requestClose: () => void;
  finishExit: () => void;
  onEscapeKeyDown?: (event: ReactKeyboardEvent<HTMLDivElement>) => void;
}

const DrawerContext = createContext<DrawerContextValue | null>(null);

function useDrawerContext(componentName: string): DrawerContextValue {
  const ctx = useContext(DrawerContext);
  if (!ctx) {
    throw new Error(`${componentName} must be used within a <Drawer> component`);
  }
  return ctx;
}

function DrawerTrigger({ children }: DrawerTriggerProps) {
  const { isOpen, drawerId, setReference, getReferenceProps } =
    useDrawerContext("Drawer.Trigger");

  if (!isValidElement(children)) {
    throw new Error("Drawer.Trigger requires a single valid React element child");
  }

  const childProps = children.props as HTMLAttributes<HTMLElement> & {
    ref?: Ref<HTMLElement>;
  };
  const mergedRef = useMergeRefs([setReference, childProps.ref]);

  const referenceProps = getReferenceProps({
    ...childProps,
    ref: mergedRef,
    "aria-haspopup": childProps["aria-haspopup"] ?? "dialog",
    "aria-expanded": isOpen,
    "aria-controls": isOpen ? drawerId : childProps["aria-controls"]
  } as Record<string, unknown>);

  return cloneElement(children, referenceProps);
}

const DrawerContent = forwardRef<HTMLDivElement, DrawerContentProps>(
  function DrawerContent(
    { children, className, style, onKeyDown, onTransitionEnd, ...rest },
    ref
  ) {
    const {
      isOpen,
      isMounted,
      phase,
      drawerId,
      titleId,
      descriptionId,
      hasTitle,
      hasDescription,
      position,
      size,
      width,
      height,
      maxWidth,
      maxHeight,
      effectiveAnimation,
      effectiveBackdropAnimation,
      effectiveDuration,
      easing,
      overlay,
      overlayVariant,
      overlayOpacity,
      overlayClassName,
      showCloseButton,
      preventClose,
      closeOnEscape,
      modal,
      initialFocus,
      className: rootClassName,
      contentClassName,
      style: rootStyle,
      portalContainer,
      context,
      portalThemeVars,
      setFloating,
      getFloatingProps,
      requestClose,
      finishExit,
      onEscapeKeyDown
    } = useDrawerContext("Drawer.Content");

    const panelRef = useRef<HTMLDivElement | null>(null);
    const mergedFloatingRef = useMergeRefs([setFloating, panelRef, ref]);

    if (!isMounted) {
      return null;
    }

    const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.key === "Escape") {
        onEscapeKeyDown?.(event);
        if (preventClose || !closeOnEscape || event.defaultPrevented) {
          event.stopPropagation();
        }
      }
    };

    const handleTransitionEnd = (
      event: ReactTransitionEvent<HTMLDivElement>
    ) => {
      onTransitionEnd?.(event);
      if (event.target === panelRef.current && phase === "exiting") {
        finishExit();
      }
    };

    const panelAnimStyle = getPanelAnimationStyle(
      effectiveAnimation,
      position,
      phase,
      effectiveDuration,
      easing
    );
    const backdropStyle = getBackdropStyle(
      overlay,
      overlayVariant,
      overlayOpacity,
      effectiveBackdropAnimation,
      phase,
      effectiveDuration
    );

    const dimensionStyle: CSSProperties = {
      ...(width !== undefined ? { width: resolveCssLength(width) } : {}),
      ...(height !== undefined ? { height: resolveCssLength(height) } : {}),
      ...(maxWidth !== undefined
        ? { maxWidth: resolveCssLength(maxWidth) }
        : {}),
      ...(maxHeight !== undefined
        ? { maxHeight: resolveCssLength(maxHeight) }
        : {})
    };

    const isHorizontal = position === "left" || position === "right";
    const sizeClasses = isHorizontal
      ? DRAWER_HORIZONTAL_SIZE_CLASSES[size]
      : DRAWER_VERTICAL_SIZE_CLASSES[size];

    return (
      <ThemedPortal root={portalContainer}>
        <FloatingOverlay
          lockScroll={modal}
          data-state={phase}
          data-position={position}
          data-modal={modal ? "true" : "false"}
          style={{ ...portalThemeVars, ...backdropStyle }}
          className={cn(
            DRAWER_OVERLAY_CLASSES,
            DRAWER_POSITION_CONTAINER_CLASSES[position],
            overlay
              ? DRAWER_OVERLAY_VARIANT_CLASSES[overlayVariant]
              : "bg-transparent pointer-events-none",
            overlayClassName
          )}
        >
          <FloatingFocusManager
            context={context}
            modal={modal}
            disabled={!isOpen}
            returnFocus
            initialFocus={initialFocus}
          >
            <div
              ref={mergedFloatingRef}
              data-state={phase}
              data-position={position}
              data-animation={effectiveAnimation}
              data-size={size}
              style={{
                ...panelAnimStyle,
                ...dimensionStyle,
                ...rootStyle,
                ...style
              }}
              {...getFloatingProps({
                id: drawerId,
                "aria-modal": modal ? true : undefined,
                "aria-labelledby": hasTitle ? titleId : undefined,
                "aria-describedby": hasDescription ? descriptionId : undefined,
                onKeyDown: handleKeyDown,
                onTransitionEnd: handleTransitionEnd,
                ...rest
              })}
              className={cn(
                DRAWER_PANEL_BASE_CLASSES,
                DRAWER_PANEL_POSITION_CLASSES[position],
                sizeClasses,
                rootClassName,
                contentClassName,
                className
              )}
            >
              {showCloseButton && (
                <button
                  type="button"
                  aria-label="Close drawer"
                  disabled={preventClose}
                  onClick={() => requestClose()}
                  className={DRAWER_CLOSE_BUTTON_CLASSES}
                >
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                    className="h-4 w-4"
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
              {children}
            </div>
          </FloatingFocusManager>
        </FloatingOverlay>
      </ThemedPortal>
    );
  }
);
DrawerContent.displayName = "Drawer.Content";

const DrawerHeader = forwardRef<HTMLDivElement, DrawerHeaderProps>(
  function DrawerHeader({ className, children, ...rest }, ref) {
    useDrawerContext("Drawer.Header");
    return (
      <div
        ref={ref}
        className={cn(DRAWER_HEADER_CLASSES, className)}
        {...rest}
      >
        {children}
      </div>
    );
  }
);
DrawerHeader.displayName = "Drawer.Header";

const DrawerTitle = forwardRef<HTMLHeadingElement, DrawerTitleProps>(
  function DrawerTitle({ className, children, ...rest }, ref) {
    const { titleId, setHasTitle } = useDrawerContext("Drawer.Title");

    useEffect(() => {
      setHasTitle(true);
      return () => setHasTitle(false);
    }, [setHasTitle]);

    return (
      <h2
        ref={ref}
        id={titleId}
        className={cn(DRAWER_TITLE_CLASSES, className)}
        {...rest}
      >
        {children}
      </h2>
    );
  }
);
DrawerTitle.displayName = "Drawer.Title";

const DrawerDescription = forwardRef<
  HTMLParagraphElement,
  DrawerDescriptionProps
>(function DrawerDescription({ className, children, ...rest }, ref) {
  const { descriptionId, setHasDescription } =
    useDrawerContext("Drawer.Description");

  useEffect(() => {
    setHasDescription(true);
    return () => setHasDescription(false);
  }, [setHasDescription]);

  return (
    <p
      ref={ref}
      id={descriptionId}
      className={cn(DRAWER_DESCRIPTION_CLASSES, className)}
      {...rest}
    >
      {children}
    </p>
  );
});
DrawerDescription.displayName = "Drawer.Description";

const DrawerBody = forwardRef<HTMLDivElement, DrawerBodyProps>(
  function DrawerBody({ className, children, ...rest }, ref) {
    useDrawerContext("Drawer.Body");
    return (
      <div ref={ref} className={cn(DRAWER_BODY_CLASSES, className)} {...rest}>
        {children}
      </div>
    );
  }
);
DrawerBody.displayName = "Drawer.Body";

const DrawerFooter = forwardRef<HTMLDivElement, DrawerFooterProps>(
  function DrawerFooter({ className, children, ...rest }, ref) {
    useDrawerContext("Drawer.Footer");
    return (
      <div
        ref={ref}
        className={cn(DRAWER_FOOTER_CLASSES, className)}
        {...rest}
      >
        {children}
      </div>
    );
  }
);
DrawerFooter.displayName = "Drawer.Footer";

function DrawerClose({ children }: DrawerCloseProps) {
  const { requestClose } = useDrawerContext("Drawer.Close");

  if (isValidElement(children)) {
    const childProps = children.props as HTMLAttributes<HTMLElement>;
    return cloneElement(children, {
      onClick: (event: ReactMouseEvent<HTMLElement>) => {
        childProps.onClick?.(event);
        if (!event.defaultPrevented) {
          requestClose();
        }
      }
    } as Record<string, unknown>);
  }

  return (
    <button type="button" onClick={() => requestClose()}>
      {children ?? "Close"}
    </button>
  );
}

function hasCompoundChildren(children: ReactNode): boolean {
  return Children.toArray(children).some(
    (child) =>
      isValidElement(child) &&
      (child.type === DrawerTrigger || child.type === DrawerContent)
  );
}

function DrawerNode({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
  content,
  renderContent,
  trigger,
  title,
  description,
  footer,
  position = "right",
  size = "md",
  width,
  height,
  maxWidth,
  maxHeight,
  animation = "slide",
  duration = 250,
  easing = "ease-out",
  backdropAnimation = "fade",
  reducedMotion = "auto",
  overlay = true,
  overlayVariant = "dark",
  overlayOpacity,
  overlayClassName,
  closeOnEscape = true,
  closeOnOverlayClick = true,
  closeOnInteractOutside = true,
  showCloseButton = true,
  preventClose = false,
  modal = true,
  initialFocus,
  onOpenAutoFocus,
  onCloseAutoFocus,
  onEscapeKeyDown,
  onInteractOutside,
  className,
  contentClassName,
  style,
  id,
  portalContainer,
  ...rest
}: DrawerProps) {
  const nodeId = useFloatingNodeId();
  const generatedId = useId();
  const drawerId = id ?? generatedId;
  const titleId = `${drawerId}-title`;
  const descriptionId = `${drawerId}-description`;

  const motionReduced = useMemo(
    () => shouldReduceMotion(reducedMotion),
    [reducedMotion]
  );
  const effectiveAnimation: DrawerAnimation = motionReduced
    ? "none"
    : animation;
  const effectiveBackdropAnimation: DrawerBackdropAnimation = motionReduced
    ? "none"
    : backdropAnimation;
  const effectiveDuration =
    motionReduced ||
    (effectiveAnimation === "none" && effectiveBackdropAnimation === "none")
      ? 0
      : Math.max(0, duration);

  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

  const [phase, setPhase] = useState<DrawerPhase>(() =>
    isOpen ? "entered" : "unmounted"
  );
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);

  const clearPendingMotion = useCallback(() => {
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
    clearPendingMotion();
    setPhase("unmounted");
  }, [clearPendingMotion]);

  useEffect(() => {
    clearPendingMotion();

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
      return;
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

    return clearPendingMotion;
  }, [isOpen, effectiveDuration, clearPendingMotion]);

  const [hasTitle, setHasTitle] = useState(false);
  const [hasDescription, setHasDescription] = useState(false);

  const prevOpenRef = useRef(isOpen);

  useEffect(() => {
    const prevOpen = prevOpenRef.current;
    prevOpenRef.current = isOpen;

    if (!prevOpen && isOpen && onOpenAutoFocus) {
      onOpenAutoFocus(new Event("drawer.openAutoFocus", { cancelable: true }));
    } else if (prevOpen && !isOpen && onCloseAutoFocus) {
      onCloseAutoFocus(
        new Event("drawer.closeAutoFocus", { cancelable: true })
      );
    }
  }, [isOpen, onOpenAutoFocus, onCloseAutoFocus]);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen && preventClose) {
        return;
      }
      if (!isControlled) {
        setUncontrolledOpen(nextOpen);
      }
      if (nextOpen !== isOpen) {
        onOpenChange?.(nextOpen);
      }
    },
    [isControlled, isOpen, onOpenChange, preventClose]
  );

  const requestClose = useCallback(() => {
    handleOpenChange(false);
  }, [handleOpenChange]);

  const { refs, context } = useFloating({
    nodeId,
    open: isOpen,
    onOpenChange: handleOpenChange
  });

  const click = useClick(context);
  const dismiss = useDismiss(context, {
    enabled: !preventClose,
    escapeKey: closeOnEscape,
    outsidePress: (event) => {
      onInteractOutside?.(event);
      if (
        preventClose ||
        !closeOnOverlayClick ||
        !closeOnInteractOutside ||
        event.defaultPrevented
      ) {
        return false;
      }
      return true;
    }
  });
  const role = useRole(context, { role: "dialog" });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    click,
    dismiss,
    role
  ]);

  const [portalThemeVars, setPortalThemeVars] = useState<
    Record<string, string>
  >({});

  useEffect(() => {
    if (isOpen) {
      setPortalThemeVars(readScopedThemeVars(anchorRef.current));
    }
  }, [isOpen]);

  const { styleProps } = extractStyleProps(rest as Record<string, unknown>);
  const rootStyle = resolveStyleProps(styleProps, style);

  const ctxValue: DrawerContextValue = {
    isOpen,
    isMounted: phase !== "unmounted",
    phase,
    drawerId,
    titleId,
    descriptionId,
    hasTitle,
    hasDescription,
    setHasTitle,
    setHasDescription,
    position,
    size,
    width,
    height,
    maxWidth,
    maxHeight,
    effectiveAnimation,
    effectiveBackdropAnimation,
    effectiveDuration,
    easing,
    overlay,
    overlayVariant,
    overlayOpacity,
    overlayClassName,
    showCloseButton,
    preventClose,
    closeOnEscape,
    modal,
    initialFocus,
    className,
    contentClassName,
    style: rootStyle,
    portalContainer,
    context,
    portalThemeVars,
    anchorRef,
    setReference: refs.setReference,
    setFloating: refs.setFloating,
    getReferenceProps,
    getFloatingProps,
    requestClose,
    finishExit,
    onEscapeKeyDown
  };

  const isCompound = hasCompoundChildren(children);
  const hasSimpleLayoutProps =
    title !== undefined || description !== undefined || footer !== undefined;

  useEffect(() => {
    const nodeEnv = (
      globalThis as { process?: { env?: { NODE_ENV?: string } } }
    ).process?.env?.NODE_ENV;
    if (nodeEnv !== "production" && isCompound && hasSimpleLayoutProps) {
      console.warn(
        "Drawer: Simple layout props (title, description, footer) are ignored when compound children (Drawer.Trigger / Drawer.Content) are used."
      );
    }
  }, [isCompound, hasSimpleLayoutProps]);

  const hasFooter =
    footer !== undefined && footer !== null && footer !== false;

  const bodyNode =
    renderContent !== undefined
      ? renderContent()
      : content !== undefined
        ? content
        : children;

  return (
    <FloatingNode id={nodeId}>
      <DrawerContext.Provider value={ctxValue}>
        <span ref={anchorRef} className="hidden" aria-hidden="true" />
        <>
          {trigger && (
            <DrawerTrigger>
              {isValidElement(trigger) ? trigger : <Button>{trigger}</Button>}
            </DrawerTrigger>
          )}
          <DrawerContent>
            {(title || description) && (
              <DrawerHeader>
                {title && <DrawerTitle>{title}</DrawerTitle>}
                {description && (
                  <DrawerDescription>{description}</DrawerDescription>
                )}
              </DrawerHeader>
            )}
            {bodyNode !== undefined && bodyNode !== null && (
              <DrawerBody>{bodyNode}</DrawerBody>
            )}
            {hasFooter && <DrawerFooter>{footer}</DrawerFooter>}
          </DrawerContent>
        </>
      </DrawerContext.Provider>
    </FloatingNode>
  );
}

function DrawerRoot(props: DrawerProps) {
  const parentId = useFloatingParentNodeId();
  if (parentId === null) {
    return (
      <FloatingTree>
        <DrawerNode {...props} />
      </FloatingTree>
    );
  }
  return <DrawerNode {...props} />;
}

export const Drawer = DrawerRoot;
