import {
  autoUpdate,
  flip,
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
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject
} from "react";
import {
  extractStyleProps,
  resolveStyleProps
} from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  MEGAMENU_BASE_CLASSES,
  MEGAMENU_ITEM_CLASSES,
  MEGAMENU_ITEM_DISABLED_CLASSES,
  MEGAMENU_ITEM_INTERACTIVE_CLASSES,
  MEGAMENU_SIZE_CLASSES,
  MEGAMENU_VARIANT_CLASSES
} from "./MegaMenu.styles.js";
import type {
  MegaMenuAlign,
  MegaMenuCategory,
  MegaMenuFeaturedCard,
  MegaMenuFooterAction,
  MegaMenuItem,
  MegaMenuLayout,
  MegaMenuPlacement,
  MegaMenuProps,
  MegaMenuSection,
  MegaMenuSize,
  MegaMenuTriggerMode,
  MegaMenuVariant
} from "./MegaMenu.types.js";
import { ThemedPortal } from "../../theme/ThemedPortal.js";

interface MegaMenuTriggerProps {
  children: ReactElement;
}

interface MegaMenuContentProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

const MEGAMENU_THEME_VARS = [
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
  "--dewix-radius-xl",
  "--dewix-shadow-sm",
  "--dewix-shadow-md",
  "--dewix-shadow-lg",
  "--dewix-shadow-xl",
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
  for (const key of MEGAMENU_THEME_VARS) {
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
  placement: MegaMenuPlacement,
  align: MegaMenuAlign
): Placement {
  if (align === "center") {
    return placement;
  }
  return `${placement}-${align}` as Placement;
}

function isTriggerModeString(
  val: ReactElement | MegaMenuTriggerMode | undefined
): val is MegaMenuTriggerMode {
  return (
    val === "hover" ||
    val === "click" ||
    val === "focus" ||
    val === "manual"
  );
}

interface MegaMenuContextValue {
  isOpen: boolean;
  menuId: string;
  triggerMode: MegaMenuTriggerMode;
  variant: MegaMenuVariant;
  size: MegaMenuSize;
  layout: MegaMenuLayout;
  isFullWidth: boolean;
  closeOnSelect: boolean;
  ariaLabel?: string;
  panelClassName?: string;
  contentClassName?: string;
  rootStyle?: CSSProperties;
  context: FloatingContext;
  actualPlacement: Placement;
  floatingStyles: CSSProperties;
  portalThemeVars: Record<string, string>;
  referenceNodeRef: RefObject<HTMLElement | null>;
  setReference: (node: HTMLElement | null) => void;
  setFloating: (node: HTMLElement | null) => void;
  getReferenceProps: (
    userProps?: Record<string, unknown>
  ) => Record<string, unknown>;
  getFloatingProps: (
    userProps?: Record<string, unknown>
  ) => Record<string, unknown>;
  closeMenu: () => void;
}

const MegaMenuContext = createContext<MegaMenuContextValue | null>(null);

function useMegaMenuContext(componentName: string): MegaMenuContextValue {
  const ctx = useContext(MegaMenuContext);
  if (!ctx) {
    throw new Error(
      `${componentName} must be used within a <MegaMenu> component`
    );
  }
  return ctx;
}

function MegaMenuTrigger({ children }: MegaMenuTriggerProps) {
  const {
    isOpen,
    menuId,
    setReference,
    referenceNodeRef,
    getReferenceProps
  } = useMegaMenuContext("MegaMenu.Trigger");

  if (!isValidElement(children)) {
    throw new Error(
      "MegaMenu.Trigger requires a single valid React element child"
    );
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
    "aria-expanded": isOpen,
    "aria-controls": isOpen ? menuId : childProps["aria-controls"]
  } as Record<string, unknown>);

  return cloneElement(children, referenceProps);
}

const MegaMenuContent = forwardRef<HTMLDivElement, MegaMenuContentProps>(
  function MegaMenuContent(
    { children, className, style, onClick, onKeyDown, ...rest },
    ref
  ) {
    const {
      isOpen,
      menuId,
      triggerMode,
      variant,
      size,
      layout,
      isFullWidth,
      closeOnSelect,
      ariaLabel,
      panelClassName,
      contentClassName,
      rootStyle,
      context,
      actualPlacement,
      floatingStyles,
      portalThemeVars,
      setFloating,
      getFloatingProps,
      closeMenu
    } = useMegaMenuContext("MegaMenu.Content");

    const panelRef = useRef<HTMLDivElement | null>(null);
    const mergedFloatingRef = useMergeRefs([setFloating, panelRef, ref]);

    if (!isOpen) {
      return null;
    }

    const handleContentClick = (event: MouseEvent<HTMLDivElement>) => {
      onClick?.(event);
      if (!closeOnSelect) return;

      const target = event.target as HTMLElement | null;
      const interactive = target?.closest(
        'a[href]:not([aria-disabled="true"]), button:not(:disabled):not([aria-disabled="true"]):not([data-megamenu-keep-open="true"]), [data-megamenu-close="true"]'
      );
      if (interactive && !interactive.hasAttribute("data-megamenu-keep-open")) {
        closeMenu();
      }
    };

    const handleContentKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = event.key;
      if (
        key !== "ArrowDown" &&
        key !== "ArrowUp" &&
        key !== "ArrowLeft" &&
        key !== "ArrowRight" &&
        key !== "Home" &&
        key !== "End"
      ) {
        return;
      }

      const container = panelRef.current;
      if (!container) return;

      const focusables = Array.from(
        container.querySelectorAll<HTMLElement>(
          'a[href]:not([aria-disabled="true"]), button:not(:disabled):not([aria-disabled="true"]), [tabindex="0"]:not([aria-disabled="true"])'
        )
      ).filter((el) => {
        const style = window.getComputedStyle(el);
        return style.display !== "none" && style.visibility !== "hidden";
      });

      if (focusables.length === 0) return;

      event.preventDefault();
      const currentIdx = focusables.indexOf(
        document.activeElement as HTMLElement
      );

      let nextIdx = 0;
      if (key === "Home") {
        nextIdx = 0;
      } else if (key === "End") {
        nextIdx = focusables.length - 1;
      } else if (key === "ArrowDown" || key === "ArrowRight") {
        nextIdx =
          currentIdx < 0 ? 0 : (currentIdx + 1) % focusables.length;
      } else {
        nextIdx =
          currentIdx <= 0 ? focusables.length - 1 : currentIdx - 1;
      }

      focusables[nextIdx]?.focus();
    };

    const initialFocus =
      triggerMode === "hover" || triggerMode === "focus" ? -1 : 0;

    const defaultWidthStyle: CSSProperties = isFullWidth
      ? {}
      : layout === "compact"
        ? { minWidth: "240px", maxWidth: "min(92vw, 380px)" }
        : { minWidth: "min(92vw, 480px)", maxWidth: "min(94vw, 960px)" };

    return (
      <ThemedPortal>
        <FloatingFocusManager
          context={context}
          modal={false}
          returnFocus
          initialFocus={initialFocus}
        >
          <div
            ref={mergedFloatingRef}
            data-placement={actualPlacement}
            data-layout={layout}
            data-variant={variant}
            style={{
              ...portalThemeVars,
              ...floatingStyles,
              ...defaultWidthStyle,
              ...rootStyle,
              ...style
            }}
            className={cn(
              MEGAMENU_BASE_CLASSES,
              MEGAMENU_VARIANT_CLASSES[variant],
              MEGAMENU_SIZE_CLASSES[size],
              panelClassName,
              contentClassName,
              className
            )}
            {...getFloatingProps({
              ...rest,
              onClick: handleContentClick,
              onKeyDown: handleContentKeyDown
            })}
            id={menuId}
          >
            <nav aria-label={ariaLabel ?? "Mega menu"}>{children}</nav>
          </div>
        </FloatingFocusManager>
      </ThemedPortal>
    );
  }
);

MegaMenuContent.displayName = "MegaMenu.Content";

function renderItemRow(
  item: MegaMenuItem,
  idx: number,
  onItemSelect?: (item: MegaMenuItem, event: MouseEvent<HTMLElement>) => void
) {
  if (item.type === "separator") {
    return (
      <hr
        key={item.id ?? `sep-${idx}`}
        className="my-1.5 border-0 border-t border-[color:var(--dewix-color-border,#e2e8f0)]"
      />
    );
  }

  if (item.type === "label") {
    return (
      <div
        key={item.id ?? `lbl-${idx}`}
        className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[color:var(--dewix-color-text-muted,#64748b)]"
      >
        {item.label}
      </div>
    );
  }

  const isDisabled = Boolean(item.disabled);
  const rel =
    item.external || item.target === "_blank" ? "noopener noreferrer" : undefined;
  const target = item.target ?? (item.external ? "_blank" : undefined);

  const innerContent = (
    <>
      {item.icon && (
        <span
          aria-hidden="true"
          className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center text-[color:var(--dewix-color-primary,#2563eb)]"
        >
          {item.icon}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-2 font-medium leading-snug">
          <span className="truncate">{item.label}</span>
          {item.badge && <span className="shrink-0">{item.badge}</span>}
        </span>
        {item.description && (
          <span className="text-xs leading-normal text-[color:var(--dewix-color-text-muted,#64748b)]">
            {item.description}
          </span>
        )}
      </span>
    </>
  );

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    if (isDisabled) {
      event.preventDefault();
      return;
    }
    item.onClick?.(event);
    onItemSelect?.(item, event);
  };

  if (item.href && !isDisabled) {
    return (
      <a
        key={item.id ?? `item-${idx}`}
        href={item.href}
        target={target}
        rel={rel}
        onClick={handleClick}
        className={cn(
          MEGAMENU_ITEM_CLASSES,
          MEGAMENU_ITEM_INTERACTIVE_CLASSES,
          "no-underline",
          item.className
        )}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button
      key={item.id ?? `item-${idx}`}
      type="button"
      disabled={isDisabled}
      aria-disabled={isDisabled || undefined}
      onClick={handleClick}
      className={cn(
        MEGAMENU_ITEM_CLASSES,
        isDisabled
          ? MEGAMENU_ITEM_DISABLED_CLASSES
          : MEGAMENU_ITEM_INTERACTIVE_CLASSES,
        item.className
      )}
    >
      {innerContent}
    </button>
  );
}

function renderFeaturedCards(
  featured: MegaMenuFeaturedCard | MegaMenuFeaturedCard[],
  onClose?: () => void
) {
  const cards = Array.isArray(featured) ? featured : [featured];
  return (
    <div className="flex flex-col gap-3">
      {cards.map((card, idx) => {
        if (card.render) {
          return <div key={card.id ?? `featured-${idx}`}>{card.render()}</div>;
        }
        const isDisabled = Boolean(card.disabled);
        const rel =
          card.external || card.target === "_blank"
            ? "noopener noreferrer"
            : undefined;
        const target = card.target ?? (card.external ? "_blank" : undefined);

        const body = (
          <div className="flex flex-col gap-2">
            {card.image && (
              <div className="overflow-hidden rounded-[var(--dewix-radius-sm,0.375rem)] bg-[color:var(--dewix-color-surface,#f1f5f9)]">
                <img
                  src={card.image}
                  alt={card.imageAlt ?? ""}
                  className="h-28 w-full object-cover"
                />
              </div>
            )}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5 font-semibold leading-snug">
                {card.icon && <span aria-hidden="true">{card.icon}</span>}
                <span>{card.title}</span>
              </div>
              {card.badge && <span className="shrink-0">{card.badge}</span>}
            </div>
            {card.description && (
              <p className="m-0 text-xs leading-relaxed text-[color:var(--dewix-color-text-muted,#64748b)]">
                {card.description}
              </p>
            )}
            {card.linkLabel && (
              <span className="mt-0.5 text-xs font-medium text-[color:var(--dewix-color-primary,#2563eb)]">
                {card.linkLabel} →
              </span>
            )}
          </div>
        );

        const cardClasses = cn(
          "block w-full rounded-[var(--dewix-radius-md,0.5rem)] border border-[color:var(--dewix-color-border,#e2e8f0)] bg-[color:var(--dewix-color-surface,#f8fafc)] p-3 text-left transition-colors duration-150 motion-reduce:transition-none",
          isDisabled
            ? MEGAMENU_ITEM_DISABLED_CLASSES
            : "hover:border-[color:var(--dewix-color-primary,#2563eb)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--dewix-color-primary,#2563eb)]",
          card.className
        );

        const handleCardClick = (e: MouseEvent<HTMLElement>) => {
          if (isDisabled) {
            e.preventDefault();
            return;
          }
          card.onClick?.(e);
          onClose?.();
        };

        if (card.href && !isDisabled) {
          return (
            <a
              key={card.id ?? `featured-${idx}`}
              href={card.href}
              target={target}
              rel={rel}
              onClick={handleCardClick}
              className={cn(cardClasses, "no-underline text-inherit")}
            >
              {body}
            </a>
          );
        }

        return (
          <button
            key={card.id ?? `featured-${idx}`}
            type="button"
            disabled={isDisabled}
            onClick={handleCardClick}
            className={cardClasses}
          >
            {body}
          </button>
        );
      })}
    </div>
  );
}

function renderSectionsGrid(
  sections: MegaMenuSection[],
  columns: number | undefined,
  onItemSelect?: (item: MegaMenuItem, event: MouseEvent<HTMLElement>) => void
) {
  const colCount =
    columns ?? Math.min(Math.max(sections.length, 1), 4);

  return (
    <div
      className="grid gap-5"
      style={{
        gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))`
      }}
    >
      {sections.map((section, sIdx) => (
        <div
          key={section.id ?? `section-${sIdx}`}
          className={cn("flex min-w-0 flex-col gap-2", section.className)}
          style={
            section.colSpan && section.colSpan > 1
              ? { gridColumn: `span ${section.colSpan} / span ${section.colSpan}` }
              : undefined
          }
        >
          {(section.title || section.description) && (
            <div className="px-2.5 pb-1">
              {section.title && (
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[color:var(--dewix-color-text-muted,#64748b)]">
                  {section.icon && (
                    <span aria-hidden="true">{section.icon}</span>
                  )}
                  <span>{section.title}</span>
                  {section.badge}
                </div>
              )}
              {section.description && (
                <p className="mt-0.5 text-xs text-[color:var(--dewix-color-text-muted,#64748b)]">
                  {section.description}
                </p>
              )}
            </div>
          )}

          {section.items && section.items.length > 0 && (
            <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
              {section.items.map((item, iIdx) => (
                <li key={item.id ?? `s-${sIdx}-i-${iIdx}`}>
                  {renderItemRow(item, iIdx, onItemSelect)}
                </li>
              ))}
            </ul>
          )}

          {section.groups &&
            section.groups.map((group, gIdx) => (
              <div
                key={group.id ?? `group-${gIdx}`}
                className={cn("mt-1 flex flex-col gap-1", group.className)}
              >
                {group.title && (
                  <div className="px-2.5 text-xs font-semibold text-[color:var(--dewix-color-text,#0f172a)]">
                    {group.title}
                  </div>
                )}
                {group.description && (
                  <div className="px-2.5 text-xs text-[color:var(--dewix-color-text-muted,#64748b)]">
                    {group.description}
                  </div>
                )}
                <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
                  {group.items.map((item, iIdx) => (
                    <li key={item.id ?? `g-${gIdx}-i-${iIdx}`}>
                      {renderItemRow(item, iIdx, onItemSelect)}
                    </li>
                  ))}
                </ul>
              </div>
            ))}

          {section.content}
        </div>
      ))}
    </div>
  );
}

interface MegaMenuCompoundComponent {
  (props: MegaMenuProps): ReactElement;
  Trigger: typeof MegaMenuTrigger;
  Content: typeof MegaMenuContent;
  displayName?: string;
}

/**
 * Accessible, Floating UI-powered `MegaMenu` supporting multi-column navigation,
 * category switching, featured cards, custom content, and both simple and compound APIs.
 */
function MegaMenuRoot({
  children,
  trigger,
  triggerMode,
  content,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  placement = "bottom",
  align = "start",
  closeOnSelect = true,
  closeOnEscape = true,
  closeOnOutsideClick = true,
  disabled = false,
  variant = "default",
  size = "md",
  layout = "default",
  columns,
  fullWidth = false,
  offset = 8,
  openDelay = 80,
  closeDelay = 150,
  sections,
  items,
  categories,
  activeCategory: controlledCategory,
  defaultActiveCategory,
  onCategoryChange,
  featured,
  featuredPosition = "right",
  footer,
  onItemSelect,
  className,
  contentClassName,
  ariaLabel,
  id,
  style,
  ...rest
}: MegaMenuProps) {
  const generatedId = useId();
  const menuId = id ?? generatedId;
  const referenceNodeRef = useRef<HTMLElement | null>(null);

  const resolvedTriggerMode: MegaMenuTriggerMode =
    triggerMode ?? (isTriggerModeString(trigger) ? trigger : "click");
  const triggerElement = isTriggerModeString(trigger) ? undefined : trigger;
  const isFullWidth = fullWidth || layout === "full-width";

  const [uncontrolledOpen, setUncontrolledOpen] = useState(
    disabled ? false : defaultOpen
  );
  const isControlled = controlledOpen !== undefined;
  const isOpen = disabled
    ? false
    : isControlled
      ? controlledOpen
      : uncontrolledOpen;

  const [uncontrolledCategory, setUncontrolledCategory] = useState<string>(
    defaultActiveCategory ?? categories?.[0]?.id ?? ""
  );
  const activeCatId =
    controlledCategory !== undefined ? controlledCategory : uncontrolledCategory;

  const handleCategorySelect = useCallback(
    (categoryId: string) => {
      if (controlledCategory === undefined) {
        setUncontrolledCategory(categoryId);
      }
      onCategoryChange?.(categoryId);
    },
    [controlledCategory, onCategoryChange]
  );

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

  const closeMenu = useCallback(() => {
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
        shift({ padding: isFullWidth ? 16 : 8 }),
        ...(isFullWidth
          ? [
              floatingSize({
                apply({ availableWidth, elements }) {
                  const targetWidth = Math.max(280, availableWidth - 16);
                  elements.floating.style.width = `${targetWidth}px`;
                  elements.floating.style.maxWidth = "calc(100vw - 32px)";
                }
              })
            ]
          : [])
      ]
    });

  const isManual = resolvedTriggerMode === "manual";
  const click = useClick(context, {
    enabled: !disabled && !isManual && resolvedTriggerMode === "click"
  });
  const hover = useHover(context, {
    enabled: !disabled && !isManual && resolvedTriggerMode === "hover",
    move: false,
    delay: { open: openDelay, close: closeDelay },
    handleClose: safePolygon()
  });
  const focus = useFocus(context, {
    enabled: !disabled && !isManual && resolvedTriggerMode === "focus"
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

  const { styleProps, restProps } = extractStyleProps(
    rest as Record<string, unknown>
  );
  const rootStyle = resolveStyleProps(styleProps, style);

  const hasDataDrivenContent =
    Boolean(sections?.length) ||
    Boolean(items?.length) ||
    Boolean(categories?.length) ||
    Boolean(featured) ||
    Boolean(footer) ||
    content !== undefined;

  const isCompoundMode = !triggerElement && !hasDataDrivenContent && Boolean(children);

  const renderFooter = () => {
    if (!footer) return null;
    if (Array.isArray(footer)) {
      const actions = footer as MegaMenuFooterAction[];
      return (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[color:var(--dewix-color-border,#e2e8f0)] pt-3">
          {actions.map((act, idx) =>
            act.href && !act.disabled ? (
              <a
                key={`footer-act-${idx}`}
                href={act.href}
                target={act.target ?? (act.external ? "_blank" : undefined)}
                rel={
                  act.external || act.target === "_blank"
                    ? "noopener noreferrer"
                    : undefined
                }
                onClick={(e) => {
                  act.onClick?.(e);
                  if (closeOnSelect) closeMenu();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[color:var(--dewix-color-primary,#2563eb)] no-underline hover:underline"
              >
                {act.icon && <span aria-hidden="true">{act.icon}</span>}
                <span>{act.label}</span>
              </a>
            ) : (
              <button
                key={`footer-act-${idx}`}
                type="button"
                disabled={act.disabled}
                onClick={(e) => {
                  act.onClick?.(e);
                  if (closeOnSelect) closeMenu();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[color:var(--dewix-color-primary,#2563eb)] hover:underline disabled:opacity-50"
              >
                {act.icon && <span aria-hidden="true">{act.icon}</span>}
                <span>{act.label}</span>
              </button>
            )
          )}
        </div>
      );
    }
    return (
      <div className="mt-4 border-t border-[color:var(--dewix-color-border,#e2e8f0)] pt-3">
        {footer}
      </div>
    );
  };

  const renderPanelBody = (
    panelSections?: MegaMenuSection[],
    panelItems?: MegaMenuItem[],
    panelFeatured?: MegaMenuFeaturedCard | MegaMenuFeaturedCard[],
    panelCustom?: ReactNode
  ) => {
    const hasFeatured = Boolean(panelFeatured);
    const hasSections = Boolean(panelSections?.length);
    const hasItems = Boolean(panelItems?.length);

    const mainContent = (
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        {hasSections &&
          renderSectionsGrid(panelSections!, columns, onItemSelect)}
        {hasItems && (
          <ul
            className={cn(
              "m-0 list-none p-0",
              columns && columns > 1
                ? "grid gap-1.5"
                : "flex flex-col gap-0.5"
            )}
            style={
              columns && columns > 1
                ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }
                : undefined
            }
          >
            {panelItems!.map((item, idx) => (
              <li key={item.id ?? `item-${idx}`}>
                {renderItemRow(item, idx, onItemSelect)}
              </li>
            ))}
          </ul>
        )}
        {panelCustom}
      </div>
    );

    if (!hasFeatured) {
      return mainContent;
    }

    if (featuredPosition === "bottom") {
      return (
        <div className="flex flex-col gap-4">
          {mainContent}
          <div className="border-t border-[color:var(--dewix-color-border,#e2e8f0)] pt-3">
            {renderFeaturedCards(panelFeatured!)}
          </div>
        </div>
      );
    }

    return (
      <div
        className={cn(
          "flex flex-col gap-5 md:flex-row",
          featuredPosition === "left" && "md:flex-row-reverse"
        )}
      >
        {mainContent}
        <div className="w-full shrink-0 md:w-64">
          {renderFeaturedCards(panelFeatured!)}
        </div>
      </div>
    );
  };

  const renderDataDrivenContent = () => {
    const customBody = content !== undefined ? content : children;

    if (categories && categories.length > 0) {
      const currentCategory =
        categories.find((c) => c.id === activeCatId) ?? categories[0];

      return (
        <div className="flex flex-col gap-4 md:flex-row">
          <div
            className="flex shrink-0 flex-col gap-1 border-b border-[color:var(--dewix-color-border,#e2e8f0)] pb-3 md:w-52 md:border-b-0 md:border-r md:pb-0 md:pr-4"
            role="tablist"
            aria-label="Menu categories"
          >
            {categories.map((cat) => {
              const isSelected = cat.id === currentCategory?.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  disabled={cat.disabled}
                  data-megamenu-keep-open="true"
                  onClick={() => {
                    if (!cat.disabled) {
                      handleCategorySelect(cat.id);
                    }
                  }}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-[var(--dewix-radius-md,0.5rem)] px-3 py-2 text-left text-sm font-medium transition-colors",
                    isSelected
                      ? "bg-[color:var(--dewix-color-surface,#f1f5f9)] text-[color:var(--dewix-color-primary,#2563eb)]"
                      : "text-[color:var(--dewix-color-text,#0f172a)] hover:bg-[color:var(--dewix-color-surface,#f8fafc)]",
                    cat.disabled && MEGAMENU_ITEM_DISABLED_CLASSES
                  )}
                >
                  <span className="flex items-center gap-2 truncate">
                    {cat.icon && <span aria-hidden="true">{cat.icon}</span>}
                    <span className="truncate">{cat.label}</span>
                  </span>
                  {cat.badge}
                </button>
              );
            })}
          </div>
          <div className="min-w-0 flex-1" role="tabpanel">
            {currentCategory &&
              renderPanelBody(
                currentCategory.sections,
                currentCategory.items,
                currentCategory.featured ?? featured,
                currentCategory.content ?? customBody
              )}
          </div>
          {renderFooter()}
        </div>
      );
    }

    return (
      <>
        {renderPanelBody(sections, items, featured, customBody)}
        {renderFooter()}
      </>
    );
  };

  const ctxValue: MegaMenuContextValue = {
    isOpen,
    menuId,
    triggerMode: resolvedTriggerMode,
    variant,
    size,
    layout,
    isFullWidth,
    closeOnSelect,
    ariaLabel,
    panelClassName: className,
    contentClassName,
    rootStyle,
    context,
    actualPlacement,
    floatingStyles: floatingStyles as CSSProperties,
    portalThemeVars,
    referenceNodeRef,
    setReference: refs.setReference,
    setFloating: refs.setFloating,
    getReferenceProps,
    getFloatingProps,
    closeMenu
  };

  return (
    <MegaMenuContext.Provider value={ctxValue}>
      {isCompoundMode ? (
        children
      ) : (
        <div className="inline-block" {...restProps}>
          {triggerElement && (
            <MegaMenuTrigger>{triggerElement}</MegaMenuTrigger>
          )}
          <MegaMenuContent>{renderDataDrivenContent()}</MegaMenuContent>
        </div>
      )}
    </MegaMenuContext.Provider>
  );
}

export const MegaMenu = MegaMenuRoot;
