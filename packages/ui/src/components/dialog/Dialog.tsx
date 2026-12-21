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
  DIALOG_BODY_CLASSES,
  DIALOG_CLOSE_BUTTON_CLASSES,
  DIALOG_DESCRIPTION_CLASSES,
  DIALOG_EASING_VALUES,
  DIALOG_FOOTER_CLASSES,
  DIALOG_HEADER_CLASSES,
  DIALOG_OVERLAY_CLASSES,
  DIALOG_OVERLAY_VARIANT_CLASSES,
  DIALOG_PANEL_BASE_CLASSES,
  DIALOG_POSITION_CLASSES,
  DIALOG_SIDE_PANEL_CLASSES,
  DIALOG_SIZE_CLASSES,
  DIALOG_TITLE_CLASSES
} from "./Dialog.styles.js";
import type {
  DialogAnimation,
  DialogBackdropAnimation,
  DialogBodyProps,
  DialogCloseProps,
  DialogContentProps,
  DialogDescriptionProps,
  DialogEasing,
  DialogFooterProps,
  DialogHeaderProps,
  DialogOverlayVariant,
  DialogPosition,
  DialogProps,
  DialogReducedMotion,
  DialogSize,
  DialogTitleProps,
  DialogTriggerProps
} from "./Dialog.types.js";
import { ThemedPortal } from "../../theme/ThemedPortal.js";

type DialogPhase = "unmounted" | "entering" | "entered" | "exiting";

const DIALOG_THEME_VARS = [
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
  for (const key of DIALOG_THEME_VARS) {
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

function shouldReduceMotion(policy: DialogReducedMotion): boolean {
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

function getSlideTransform(position: DialogPosition): string {
  switch (position) {
    case "top":
      return "translate3d(0, -24px, 0)";
    case "bottom":
      return "translate3d(0, 24px, 0)";
    case "left":
      return "translate3d(-32px, 0, 0)";
    case "right":
      return "translate3d(32px, 0, 0)";
    case "top-left":
      return "translate3d(-20px, -20px, 0)";
    case "top-right":
      return "translate3d(20px, -20px, 0)";
    case "bottom-left":
      return "translate3d(-20px, 20px, 0)";
    case "bottom-right":
      return "translate3d(20px, 20px, 0)";
    case "center":
    default:
      return "translate3d(0, 16px, 0)";
  }
}

function getPanelAnimationStyle(
  animation: DialogAnimation,
  position: DialogPosition,
  phase: DialogPhase,
  duration: number,
  easing: DialogEasing
): CSSProperties {
  if (animation === "none" || duration <= 0) {
    return {};
  }

  const easingCss = DIALOG_EASING_VALUES[easing];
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
    case "slide-up":
      return { opacity: 0, transform: "translate3d(0, 20px, 0)", transition };
    case "slide-down":
      return { opacity: 0, transform: "translate3d(0, -20px, 0)", transition };
    case "slide-left":
      return { opacity: 0, transform: "translate3d(24px, 0, 0)", transition };
    case "slide-right":
      return { opacity: 0, transform: "translate3d(-24px, 0, 0)", transition };
    case "zoom":
      return { opacity: 0, transform: "scale(0.9)", transition };
    case "zoom-in":
      return { opacity: 0, transform: "scale(0.85)", transition };
    case "zoom-out":
      return { opacity: 0, transform: "scale(1.1)", transition };
  }
}

function getBackdropStyle(
  overlay: boolean,
  overlayVariant: DialogOverlayVariant,
  overlayOpacity: number | undefined,
  backdropAnimation: DialogBackdropAnimation,
  phase: DialogPhase,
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

interface DialogContextValue {
  isOpen: boolean;
  isMounted: boolean;
  phase: DialogPhase;
  dialogId: string;
  titleId: string;
  descriptionId: string;
  hasTitle: boolean;
  hasDescription: boolean;
  setHasTitle: (value: boolean) => void;
  setHasDescription: (value: boolean) => void;
  size: DialogSize;
  position: DialogPosition;
  effectiveAnimation: DialogAnimation;
  effectiveBackdropAnimation: DialogBackdropAnimation;
  effectiveDuration: number;
  easing: DialogEasing;
  width?: number | string;
  height?: number | string;
  maxWidth?: number | string;
  maxHeight?: number | string;
  overlay: boolean;
  overlayVariant: DialogOverlayVariant;
  overlayOpacity?: number;
  overlayClassName?: string;
  showCloseButton: boolean;
  preventClose: boolean;
  closeOnEscape: boolean;
  initialFocus?: number | RefObject<HTMLElement | null>;
  className?: string;
  contentClassName?: string;
  rootStyle?: CSSProperties;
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

const DialogContext = createContext<DialogContextValue | null>(null);

function useDialogContext(componentName: string): DialogContextValue {
  const ctx = useContext(DialogContext);
  if (!ctx) {
    throw new Error(`${componentName} must be used within a <Dialog> component`);
  }
  return ctx;
}

function DialogTrigger({ children }: DialogTriggerProps) {
  const { isOpen, dialogId, setReference, getReferenceProps } =
    useDialogContext("Dialog.Trigger");

  if (!isValidElement(children)) {
    throw new Error("Dialog.Trigger requires a single valid React element child");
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
    "aria-controls": isOpen ? dialogId : childProps["aria-controls"]
  } as Record<string, unknown>);

  return cloneElement(children, referenceProps);
}

const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(
  function DialogContent(
    { children, className, style, onKeyDown, onTransitionEnd, ...rest },
    ref
  ) {
    const {
      isOpen,
      isMounted,
      phase,
      dialogId,
      titleId,
      descriptionId,
      hasTitle,
      hasDescription,
      size,
      position,
      effectiveAnimation,
      effectiveBackdropAnimation,
      effectiveDuration,
      easing,
      width,
      height,
      maxWidth,
      maxHeight,
      overlay,
      overlayVariant,
      overlayOpacity,
      overlayClassName,
      showCloseButton,
      preventClose,
      closeOnEscape,
      initialFocus,
      className: rootClassName,
      contentClassName,
      rootStyle,
      portalContainer,
      context,
      portalThemeVars,
      setFloating,
      getFloatingProps,
      requestClose,
      finishExit,
      onEscapeKeyDown
    } = useDialogContext("Dialog.Content");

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

    return (
      <ThemedPortal root={portalContainer}>
        <FloatingOverlay
          lockScroll
          data-state={phase}
          data-position={position}
          style={{ ...portalThemeVars, ...backdropStyle }}
          className={cn(
            DIALOG_OVERLAY_CLASSES,
            DIALOG_POSITION_CLASSES[position],
            overlay
              ? DIALOG_OVERLAY_VARIANT_CLASSES[overlayVariant]
              : "bg-transparent pointer-events-none",
            overlayClassName
          )}
        >
          <FloatingFocusManager
            context={context}
            modal
            disabled={!isOpen}
            returnFocus
            initialFocus={initialFocus}
          >
            <div
              ref={mergedFloatingRef}
              data-state={phase}
              data-position={position}
              data-animation={effectiveAnimation}
              style={{
                ...panelAnimStyle,
                ...dimensionStyle,
                ...rootStyle,
                ...style
              }}
              className={cn(
                DIALOG_PANEL_BASE_CLASSES,
                width === undefined && DIALOG_SIZE_CLASSES[size],
                DIALOG_SIDE_PANEL_CLASSES[position],
                rootClassName,
                contentClassName,
                className
              )}
              {...getFloatingProps({
                ...rest,
                onKeyDown: handleKeyDown,
                onTransitionEnd: handleTransitionEnd
              })}
              id={dialogId}
              role="dialog"
              aria-modal="true"
              aria-labelledby={hasTitle ? titleId : rest["aria-labelledby"]}
              aria-describedby={
                hasDescription ? descriptionId : rest["aria-describedby"]
              }
            >
              {showCloseButton && (
                <button
                  type="button"
                  aria-label="Close dialog"
                  disabled={preventClose}
                  onClick={() => requestClose()}
                  className={DIALOG_CLOSE_BUTTON_CLASSES}
                >
                  <svg
                    aria-hidden="true"
                    className="h-4 w-4"
                    viewBox="0 0 16 16"
                    fill="none"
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
DialogContent.displayName = "Dialog.Content";

const DialogHeader = forwardRef<HTMLDivElement, DialogHeaderProps>(
  function DialogHeader({ className, children, ...rest }, ref) {
    useDialogContext("Dialog.Header");
    return (
      <div ref={ref} className={cn(DIALOG_HEADER_CLASSES, className)} {...rest}>
        {children}
      </div>
    );
  }
);
DialogHeader.displayName = "Dialog.Header";

const DialogTitle = forwardRef<HTMLHeadingElement, DialogTitleProps>(
  function DialogTitle({ className, children, ...rest }, ref) {
    const { titleId, setHasTitle } = useDialogContext("Dialog.Title");

    useEffect(() => {
      setHasTitle(true);
      return () => setHasTitle(false);
    }, [setHasTitle]);

    return (
      <h2
        ref={ref}
        id={titleId}
        className={cn(DIALOG_TITLE_CLASSES, className)}
        {...rest}
      >
        {children}
      </h2>
    );
  }
);
DialogTitle.displayName = "Dialog.Title";

const DialogDescription = forwardRef<
  HTMLParagraphElement,
  DialogDescriptionProps
>(function DialogDescription({ className, children, ...rest }, ref) {
  const { descriptionId, setHasDescription } =
    useDialogContext("Dialog.Description");

  useEffect(() => {
    setHasDescription(true);
    return () => setHasDescription(false);
  }, [setHasDescription]);

  return (
    <p
      ref={ref}
      id={descriptionId}
      className={cn(DIALOG_DESCRIPTION_CLASSES, className)}
      {...rest}
    >
      {children}
    </p>
  );
});
DialogDescription.displayName = "Dialog.Description";

const DialogBody = forwardRef<HTMLDivElement, DialogBodyProps>(
  function DialogBody({ className, children, ...rest }, ref) {
    useDialogContext("Dialog.Body");
    return (
      <div ref={ref} className={cn(DIALOG_BODY_CLASSES, className)} {...rest}>
        {children}
      </div>
    );
  }
);
DialogBody.displayName = "Dialog.Body";

const DialogFooter = forwardRef<HTMLDivElement, DialogFooterProps>(
  function DialogFooter({ className, children, ...rest }, ref) {
    useDialogContext("Dialog.Footer");
    return (
      <div ref={ref} className={cn(DIALOG_FOOTER_CLASSES, className)} {...rest}>
        {children}
      </div>
    );
  }
);
DialogFooter.displayName = "Dialog.Footer";

function DialogClose({ children }: DialogCloseProps) {
  const { requestClose } = useDialogContext("Dialog.Close");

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
      (child.type === DialogTrigger || child.type === DialogContent)
  );
}

function DialogNode({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
  content,
  renderContent,
  trigger,
  title,
  description,
  confirm,
  cancel,
  confirmText,
  cancelText,
  onConfirm,
  footer,
  size = "md",
  position,
  placement = "center",
  animation = "scale",
  duration = 200,
  easing = "ease-out",
  backdropAnimation = "fade",
  reducedMotion = "auto",
  width,
  height,
  maxWidth,
  maxHeight,
  overlay = true,
  overlayVariant = "dark",
  overlayOpacity,
  overlayClassName,
  closeOnEscape = true,
  closeOnOverlayClick = true,
  showCloseButton = true,
  closeOnInteractOutside = true,
  preventClose = false,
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
}: DialogProps) {
  const nodeId = useFloatingNodeId();
  const generatedId = useId();
  const dialogId = id ?? generatedId;
  const titleId = `${dialogId}-title`;
  const descriptionId = `${dialogId}-description`;

  const resolvedPosition: DialogPosition = position ?? placement ?? "center";
  const motionReduced = useMemo(
    () => shouldReduceMotion(reducedMotion),
    [reducedMotion]
  );
  const effectiveAnimation: DialogAnimation = motionReduced
    ? "none"
    : animation;
  const effectiveBackdropAnimation: DialogBackdropAnimation = motionReduced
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

  const [phase, setPhase] = useState<DialogPhase>(() =>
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
  const [isConfirmPending, setIsConfirmPending] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const isConfirmBusy = Boolean(confirm?.loading || isConfirmPending);
  const effectivePreventClose = Boolean(preventClose || isConfirmBusy);

  const prevOpenRef = useRef(isOpen);

  useEffect(() => {
    const prevOpen = prevOpenRef.current;
    prevOpenRef.current = isOpen;

    if (!prevOpen && isOpen && onOpenAutoFocus) {
      onOpenAutoFocus(new Event("dialog.openAutoFocus", { cancelable: true }));
    } else if (prevOpen && !isOpen && onCloseAutoFocus) {
      onCloseAutoFocus(
        new Event("dialog.closeAutoFocus", { cancelable: true })
      );
    }
  }, [isOpen, onOpenAutoFocus, onCloseAutoFocus]);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen && effectivePreventClose) {
        return;
      }
      if (!isControlled) {
        setUncontrolledOpen(nextOpen);
      }
      if (nextOpen !== isOpen) {
        onOpenChange?.(nextOpen);
      }
    },
    [effectivePreventClose, isControlled, isOpen, onOpenChange]
  );

  const closeAfterConfirm = useCallback(() => {
    if (preventClose) {
      return;
    }
    if (!isControlled) {
      setUncontrolledOpen(false);
    }
    if (isOpen) {
      onOpenChange?.(false);
    }
  }, [isControlled, isOpen, onOpenChange, preventClose]);

  const requestClose = useCallback(() => {
    handleOpenChange(false);
  }, [handleOpenChange]);

  const resolvedConfirm =
    confirm ??
    (confirmText !== undefined || onConfirm !== undefined
      ? { label: confirmText ?? "Confirm", onClick: onConfirm }
      : undefined);
  const resolvedCancel =
    cancel ?? (cancelText !== undefined ? { label: cancelText } : undefined);

  const handleCancelClick = useCallback(() => {
    if (isConfirmBusy || resolvedCancel?.disabled) {
      return;
    }
    resolvedCancel?.onClick?.();
    requestClose();
  }, [resolvedCancel, isConfirmBusy, requestClose]);

  const handleConfirmClick = useCallback(async () => {
    if (isConfirmBusy || resolvedConfirm?.disabled) {
      return;
    }
    if (!resolvedConfirm?.onClick) {
      requestClose();
      return;
    }

    const result = resolvedConfirm.onClick();
    if (result && typeof (result as Promise<unknown>).then === "function") {
      setIsConfirmPending(true);
      try {
        await result;
        if (mountedRef.current) {
          setIsConfirmPending(false);
          closeAfterConfirm();
        }
      } catch {
        if (mountedRef.current) {
          setIsConfirmPending(false);
        }
      }
      return;
    }

    requestClose();
  }, [closeAfterConfirm, resolvedConfirm, isConfirmBusy, requestClose]);

  const { refs, context } = useFloating({
    nodeId,
    open: isOpen,
    onOpenChange: handleOpenChange
  });

  const click = useClick(context);
  const dismiss = useDismiss(context, {
    enabled: !effectivePreventClose,
    escapeKey: closeOnEscape,
    outsidePress: (event) => {
      onInteractOutside?.(event);
      if (
        effectivePreventClose ||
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

  const ctxValue: DialogContextValue = {
    isOpen,
    isMounted: phase !== "unmounted",
    phase,
    dialogId,
    titleId,
    descriptionId,
    hasTitle,
    hasDescription,
    setHasTitle,
    setHasDescription,
    size,
    position: resolvedPosition,
    effectiveAnimation,
    effectiveBackdropAnimation,
    effectiveDuration,
    easing,
    width,
    height,
    maxWidth,
    maxHeight,
    overlay,
    overlayVariant,
    overlayOpacity,
    overlayClassName,
    showCloseButton,
    preventClose: effectivePreventClose,
    closeOnEscape,
    initialFocus,
    className,
    contentClassName,
    rootStyle,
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
    title !== undefined ||
    description !== undefined ||
    confirm !== undefined ||
    cancel !== undefined ||
    footer !== undefined;

  useEffect(() => {
    const nodeEnv = (
      globalThis as { process?: { env?: { NODE_ENV?: string } } }
    ).process?.env?.NODE_ENV;
    if (nodeEnv !== "production" && isCompound && hasSimpleLayoutProps) {
      console.warn(
        "Dialog: Simple layout props (title, description, confirm, cancel, footer) are ignored when compound children (Dialog.Trigger / Dialog.Content) are used."
      );
    }
  }, [isCompound, hasSimpleLayoutProps]);

  const bodyNode =
    renderContent !== undefined
      ? renderContent()
      : content !== undefined
        ? content
        : children;

  const hasCustomFooter =
    footer !== undefined && footer !== null && footer !== false;
  const hasDefaultFooter =
    !hasCustomFooter &&
    footer !== null &&
    footer !== false &&
    Boolean(resolvedCancel || resolvedConfirm);

  return (
    <FloatingNode id={nodeId}>
      <DialogContext.Provider value={ctxValue}>
        <span ref={anchorRef} className="hidden" aria-hidden="true" />
        <>
          {trigger && (
            <DialogTrigger>
              {isValidElement(trigger) ? trigger : <Button>{trigger}</Button>}
            </DialogTrigger>
          )}
          <DialogContent>
            {(title || description) && (
              <DialogHeader>
                {title && <DialogTitle>{title}</DialogTitle>}
                {description && (
                  <DialogDescription>{description}</DialogDescription>
                )}
              </DialogHeader>
            )}
            {bodyNode !== undefined && bodyNode !== null && (
              <DialogBody>{bodyNode}</DialogBody>
            )}
            {(hasCustomFooter || hasDefaultFooter) && (
              <DialogFooter>
                {hasCustomFooter ? (
                  footer
                ) : (
                  <>
                    {resolvedCancel && (
                      <Button
                        variant={resolvedCancel.variant ?? "outline"}
                        disabled={resolvedCancel.disabled || isConfirmBusy}
                        onClick={handleCancelClick}
                      >
                        {resolvedCancel.label ?? "Cancel"}
                      </Button>
                    )}
                    {resolvedConfirm && (
                      <Button
                        variant={resolvedConfirm.variant ?? "primary"}
                        loading={isConfirmBusy}
                        disabled={resolvedConfirm.disabled}
                        onClick={handleConfirmClick}
                      >
                        {resolvedConfirm.label ?? "Confirm"}
                      </Button>
                    )}
                  </>
                )}
              </DialogFooter>
            )}
          </DialogContent>
        </>
      </DialogContext.Provider>
    </FloatingNode>
  );
}

function DialogRoot(props: DialogProps) {
  const parentId = useFloatingParentNodeId();
  if (parentId === null) {
    return (
      <FloatingTree>
        <DialogNode {...props} />
      </FloatingTree>
    );
  }
  return <DialogNode {...props} />;
}

/**
 * Accessible, modal `Dialog` component supporting position-based layouts, enter/exit animations, and configuration props.
 */
export const Dialog = DialogRoot;
