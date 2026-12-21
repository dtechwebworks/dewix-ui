import {
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import {
  extractStyleProps,
  resolveStyleProps,
} from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import { Avatar } from "../avatar/Avatar.js";
import { Button } from "../button/Button.js";
import { DropdownMenu } from "../dropdown-menu/DropdownMenu.js";
import type { DropdownMenuItemConfig } from "../dropdown-menu/DropdownMenu.types.js";
import {
  navbarDesktopVisibleClasses,
  navbarItemBaseClasses,
  navbarMobileToggleClasses,
  navbarPlacementClasses,
  navbarPositionClasses,
  navbarRootBaseClasses,
  navbarSizeClasses,
  navbarVariantClasses,
} from "./Navbar.styles.js";
import type {
  NavbarActionItem,
  NavbarActions,
  NavbarBrand,
  NavbarItem,
  NavbarProps,
} from "./Navbar.types.js";

function isBrandConfig(
  brand: NavbarProps["brand"]
): brand is NavbarBrand {
  return (
    typeof brand === "object" &&
    brand !== null &&
    !isValidElement(brand) &&
    ("name" in brand ||
      "subtitle" in brand ||
      "logo" in brand ||
      "href" in brand ||
      "render" in brand)
  );
}

function isActionsConfig(
  actions: NavbarProps["actions"]
): actions is NavbarActions {
  return (
    typeof actions === "object" &&
    actions !== null &&
    !isValidElement(actions) &&
    ("primary" in actions ||
      "secondary" in actions ||
      "items" in actions ||
      "align" in actions)
  );
}

function getItemKey(item: NavbarItem, index: number): string {
  if (item.id) return item.id;
  if (item.key) return item.key;
  if (item.href) return item.href;
  if (typeof item.label === "string") return item.label;
  return `nav-item-${index}`;
}

function ChevronDownIcon({ rotated = false }: { rotated?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={cn(
        "h-3.5 w-3.5 shrink-0 transition-transform duration-150 motion-reduce:transition-none",
        rotated && "rotate-180"
      )}
      viewBox="0 0 20 20"
      fill="none"
    >
      <path
        d="M6 8l4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HamburgerIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 6h16M4 12h16M4 18h16"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none">
      <path
        d="M6 6l12 12M18 6l-12 12"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function toDropdownMenuItems(
  items: NavbarItem[],
  onSelectItem: (item: NavbarItem, key: string, e?: MouseEvent<HTMLElement>) => void,
  prefix = ""
): DropdownMenuItemConfig[] {
  return items.map((item, idx) => {
    const itemKey = getItemKey(item, idx);
    const fullKey = prefix ? `${prefix}.${itemKey}` : itemKey;

    if (item.type === "separator") {
      return { type: "separator", className: item.className };
    }
    if (item.type === "label") {
      return {
        type: "label",
        label: item.label ?? "",
        className: item.className,
      };
    }
    if (item.type === "group" && item.children) {
      return {
        type: "group",
        label: item.label,
        items: toDropdownMenuItems(item.children, onSelectItem, fullKey),
        className: item.className,
      };
    }
    if (item.children && item.children.length > 0) {
      return {
        type: "sub",
        label: item.label ?? "",
        startIcon: item.icon,
        disabled: item.disabled,
        items: toDropdownMenuItems(item.children, onSelectItem, fullKey),
        className: item.className,
      };
    }
    return {
      type: "item",
      label: item.label ?? "",
      description: item.description,
      startIcon: item.icon,
      disabled: item.disabled,
      className: item.className,
      onSelect: (ev) => {
        onSelectItem(item, itemKey, ev as unknown as MouseEvent<HTMLElement>);
        if (item.href && typeof window !== "undefined") {
          if (item.external || item.target === "_blank") {
            window.open(item.href, item.target ?? "_blank", "noopener,noreferrer");
          } else {
            window.location.assign(item.href);
          }
        }
      },
    };
  });
}

function renderActionButton(
  action: NavbarActionItem,
  defaultVariant: "primary" | "outline",
  key: string
) {
  const btn = (
    <Button
      key={key}
      type="button"
      size={action.size ?? "sm"}
      variant={action.variant ?? defaultVariant}
      disabled={action.disabled}
      loading={action.loading}
      onClick={action.onClick}
    >
      {action.icon && <span className="inline-flex shrink-0">{action.icon}</span>}
      <span>{action.label}</span>
    </Button>
  );

  if (action.href) {
    return (
      <a key={key} href={action.href} className="inline-flex no-underline">
        {btn}
      </a>
    );
  }
  return btn;
}

export const Navbar = forwardRef<HTMLElement, NavbarProps>(
  function Navbar(props, forwardedRef) {
    const {
      brand,
      items = [],
      activeItem: controlledActiveItem,
      defaultActiveItem,
      onActiveChange,
      profile,
      actions,
      variant = "default",
      size = "md",
      position = "static",
      width = "full",
      placement = "start",
      responsive = true,
      mobileBreakpoint = "md",
      mobileOpen: controlledMobileOpen,
      defaultMobileOpen = false,
      onMobileOpenChange,
      lockScrollOnMobileOpen = true,
      hamburgerIcon,
      closeIcon,
      showBorder,
      showShadow,
      brandClassName,
      navClassName,
      actionsClassName,
      dropdownClassName,
      profileClassName,
      className,
      style,
      id: providedId,
      "aria-label": ariaLabel = "Main navigation",
      ...restProps
    } = props;

    const { styleProps, restProps: navRestProps } = extractStyleProps(
      restProps as Record<string, unknown>
    );

    const generatedId = useId();
    const baseId = providedId ?? `dewix-navbar-${generatedId}`;
    const mobileMenuId = `${baseId}-mobile-menu`;

    // Active item state
    const isActiveControlled = controlledActiveItem !== undefined;
    const [uncontrolledActive, setUncontrolledActive] = useState<string | undefined>(
      defaultActiveItem
    );
    const currentActiveItem = isActiveControlled
      ? controlledActiveItem
      : uncontrolledActive;

    // Mobile menu open state
    const isMobileControlled = controlledMobileOpen !== undefined;
    const [uncontrolledMobileOpen, setUncontrolledMobileOpen] = useState(
      defaultMobileOpen
    );
    const isMobileOpen =
      responsive &&
      (isMobileControlled ? controlledMobileOpen : uncontrolledMobileOpen);

    const [expandedMobileGroups, setExpandedMobileGroups] = useState<
      Record<string, boolean>
    >({});

    const setMobileOpenState = useCallback(
      (nextOpen: boolean) => {
        if (!isMobileControlled) {
          setUncontrolledMobileOpen(nextOpen);
        }
        onMobileOpenChange?.(nextOpen);
      },
      [isMobileControlled, onMobileOpenChange]
    );

    const navRef = useRef<HTMLElement | null>(null);
    const setMergedRef = useCallback(
      (node: HTMLElement | null) => {
        navRef.current = node;
        if (typeof forwardedRef === "function") {
          forwardedRef(node);
        } else if (forwardedRef) {
          forwardedRef.current = node;
        }
      },
      [forwardedRef]
    );

    // Close mobile menu on Escape & outside click
    useEffect(() => {
      if (!isMobileOpen || typeof document === "undefined") return;

      const handleKeyDown = (e: globalThis.KeyboardEvent) => {
        if (e.key === "Escape") {
          setMobileOpenState(false);
        }
      };

      const handlePointerDown = (e: globalThis.PointerEvent) => {
        const target = e.target as Node | null;
        if (target && navRef.current && !navRef.current.contains(target)) {
          setMobileOpenState(false);
        }
      };

      document.addEventListener("keydown", handleKeyDown);
      document.addEventListener("pointerdown", handlePointerDown);
      return () => {
        document.removeEventListener("keydown", handleKeyDown);
        document.removeEventListener("pointerdown", handlePointerDown);
      };
    }, [isMobileOpen, setMobileOpenState]);

    // Lock body scroll when mobile menu is open
    useEffect(() => {
      if (
        !isMobileOpen ||
        !lockScrollOnMobileOpen ||
        typeof document === "undefined"
      ) {
        return;
      }
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }, [isMobileOpen, lockScrollOnMobileOpen]);

    const handleSelectNavItem = useCallback(
      (
        item: NavbarItem,
        itemKey: string,
        event?: MouseEvent<HTMLElement>
      ) => {
        if (item.disabled) {
          event?.preventDefault();
          return;
        }
        item.onClick?.(event as MouseEvent<HTMLElement>);
        if (!isActiveControlled) {
          setUncontrolledActive(itemKey);
        }
        onActiveChange?.(itemKey, item);
        if (isMobileOpen) {
          setMobileOpenState(false);
        }
      },
      [isActiveControlled, onActiveChange, isMobileOpen, setMobileOpenState]
    );

    // Render brand section
    const renderBrand = () => {
      if (!brand) return null;
      if (!isBrandConfig(brand)) {
        return <div className={cn("shrink-0", brandClassName)}>{brand}</div>;
      }
      if (brand.render) {
        return (
          <div className={cn("shrink-0", brand.className, brandClassName)}>
            {brand.render()}
          </div>
        );
      }

      const logoNode =
        typeof brand.logo === "string" ? (
          <img
            src={brand.logo}
            alt={brand.logoAlt ?? (typeof brand.name === "string" ? brand.name : "Brand logo")}
            style={{
              width: brand.logoWidth ?? 28,
              height: brand.logoHeight ?? 28,
            }}
            className="shrink-0 rounded-[var(--dewix-radius-sm,0.25rem)] object-contain"
          />
        ) : (
          brand.logo
        );

      const content = (
        <span className="inline-flex items-center gap-2.5">
          {logoNode}
          {(brand.name || brand.subtitle) && (
            <span className="flex flex-col leading-tight">
              {brand.name && (
                <span className="text-base font-bold tracking-tight text-[color:var(--dewix-color-text,#0f172b)]">
                  {brand.name}
                </span>
              )}
              {brand.subtitle && (
                <span className="text-[11px] font-normal text-[color:var(--dewix-color-text-muted,#475569)]">
                  {brand.subtitle}
                </span>
              )}
            </span>
          )}
        </span>
      );

      if (brand.href) {
        return (
          <a
            href={brand.href}
            onClick={brand.onClick}
            className={cn(
              "inline-flex shrink-0 items-center no-underline outline-none focus-visible:ring-2 focus-visible:ring-[var(--dewix-color-primary,#000000)] rounded-[var(--dewix-radius-sm,0.25rem)]",
              brand.className,
              brandClassName
            )}
          >
            {content}
          </a>
        );
      }

      return (
        <div
          onClick={brand.onClick}
          className={cn(
            "inline-flex shrink-0 items-center",
            brand.onClick && "cursor-pointer",
            brand.className,
            brandClassName
          )}
        >
          {content}
        </div>
      );
    };

    // Render profile section
    const profileDropdownItems = useMemo<DropdownMenuItemConfig[]>(() => {
      if (!profile) return [];
      const list: DropdownMenuItemConfig[] = [];
      if (profile.name || profile.email || profile.role) {
        list.push({
          type: "label",
          label: (
            <div className="flex flex-col">
              {profile.name && (
                <span className="font-semibold text-[color:var(--dewix-color-text,#0f172b)]">
                  {profile.name}
                </span>
              )}
              {profile.email && (
                <span className="text-xs font-normal text-[color:var(--dewix-color-text-muted,#475569)]">
                  {profile.email}
                </span>
              )}
              {profile.role && (
                <span className="mt-0.5 text-[11px] font-medium text-[color:var(--dewix-color-primary,#000000)]">
                  {profile.role}
                </span>
              )}
            </div>
          ),
        });
        list.push({ type: "separator" });
      }
      if (profile.menuItems) {
        list.push(...profile.menuItems);
      }
      if (profile.onLogout) {
        if (profile.menuItems && profile.menuItems.length > 0) {
          list.push({ type: "separator" });
        }
        list.push({
          type: "item",
          label: profile.logoutLabel ?? "Log out",
          variant: "danger",
          onSelect: () => profile.onLogout?.(),
        });
      }
      return list;
    }, [profile]);

    const renderProfile = () => {
      if (!profile) return null;
      if (profile.render) {
        return (
          <div className={cn("shrink-0", profile.className, profileClassName)}>
            {profile.render()}
          </div>
        );
      }

      const avatarNode = (
        <Avatar
          src={profile.avatarSrc}
          alt={profile.avatarAlt ?? profile.name}
          name={profile.name}
          fallback={profile.avatarFallback}
          size="sm"
        />
      );

      const triggerContent = (
        <span className="inline-flex items-center gap-2">
          {avatarNode}
          {profile.showName && profile.name && (
            <span className="hidden lg:inline-flex flex-col text-left leading-tight">
              <span className="text-xs font-semibold text-[color:var(--dewix-color-text,#0f172b)]">
                {profile.name}
              </span>
              {(profile.status || profile.role) && (
                <span className="text-[11px] text-[color:var(--dewix-color-text-muted,#475569)]">
                  {profile.status ?? profile.role}
                </span>
              )}
            </span>
          )}
        </span>
      );

      if (profileDropdownItems.length > 0) {
        return (
          <div className={cn("shrink-0", profile.className, profileClassName)}>
            <DropdownMenu
              placement="bottom-end"
              contentClassName={dropdownClassName}
              trigger={
                <button
                  type="button"
                  aria-label={
                    profile.name ? `${profile.name} account menu` : "Account menu"
                  }
                  className="inline-flex items-center gap-1.5 rounded-full p-0.5 transition-colors hover:bg-[color:var(--dewix-color-surface,#f8fafc)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--dewix-color-primary,#000000)] cursor-pointer"
                >
                  {triggerContent}
                  <ChevronDownIcon />
                </button>
              }
              items={profileDropdownItems}
            />
          </div>
        );
      }

      return (
        <div
          className={cn(
            "inline-flex shrink-0 items-center gap-2",
            profile.className,
            profileClassName
          )}
        >
          {triggerContent}
        </div>
      );
    };

    // Render actions section
    const renderActions = () => {
      if (!actions) return null;
      if (!isActionsConfig(actions)) {
        return (
          <div className={cn("flex items-center gap-2", actionsClassName)}>
            {actions}
          </div>
        );
      }
      return (
        <div
          className={cn(
            "flex items-center gap-2",
            actions.align === "start" ? "justify-start" : "justify-end",
            actions.className,
            actionsClassName
          )}
        >
          {actions.items}
          {actions.secondary &&
            renderActionButton(actions.secondary, "outline", "secondary")}
          {actions.primary &&
            renderActionButton(actions.primary, "primary", "primary")}
        </div>
      );
    };

    // Render desktop nav items
    const renderDesktopItems = () => {
      if (items.length === 0) return null;
      return (
        <ul
          className={cn(
            "m-0 flex list-none items-center gap-1 p-0",
            navClassName
          )}
        >
          {items.map((item, idx) => {
            const itemKey = getItemKey(item, idx);
            const isActive =
              item.active ??
              (currentActiveItem !== undefined && currentActiveItem === itemKey);

            if (item.children && item.children.length > 0) {
              const menuItems = toDropdownMenuItems(
                item.children,
                handleSelectNavItem,
                itemKey
              );
              return (
                <li key={itemKey} className="inline-flex">
                  <DropdownMenu
                    placement="bottom-start"
                    contentClassName={dropdownClassName}
                    trigger={
                      <button
                        type="button"
                        disabled={item.disabled}
                        className={cn(
                          navbarItemBaseClasses,
                          isActive
                            ? "bg-[color:var(--dewix-color-surface,#f8fafc)] text-[color:var(--dewix-color-primary,#000000)]"
                            : "text-[color:var(--dewix-color-text-muted,#475569)] hover:bg-[color:var(--dewix-color-surface,#f8fafc)] hover:text-[color:var(--dewix-color-text,#0f172b)]",
                          item.disabled && "opacity-45 cursor-not-allowed",
                          item.className
                        )}
                      >
                        {item.icon && <span className="shrink-0">{item.icon}</span>}
                        <span>{item.label}</span>
                        {item.badge && <span className="ml-1">{item.badge}</span>}
                        <ChevronDownIcon />
                      </button>
                    }
                    items={menuItems}
                  />
                </li>
              );
            }

            const itemClass = cn(
              navbarItemBaseClasses,
              "no-underline",
              isActive
                ? "bg-[color:var(--dewix-color-surface,#f8fafc)] text-[color:var(--dewix-color-primary,#000000)] font-semibold"
                : "text-[color:var(--dewix-color-text-muted,#475569)] hover:bg-[color:var(--dewix-color-surface,#f8fafc)] hover:text-[color:var(--dewix-color-text,#0f172b)]",
              item.disabled && "opacity-45 pointer-events-none",
              item.className
            );

            const inner = (
              <>
                {item.icon && <span className="shrink-0">{item.icon}</span>}
                <span>{item.label}</span>
                {item.badge && <span className="ml-1">{item.badge}</span>}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2 -bottom-0.5 h-0.5 rounded-full bg-[color:var(--dewix-color-primary,#000000)]"
                  />
                )}
              </>
            );

            return (
              <li key={itemKey} className="inline-flex">
                {item.href ? (
                  <a
                    href={item.disabled ? undefined : item.href}
                    target={item.target ?? (item.external ? "_blank" : undefined)}
                    rel={item.external ? "noopener noreferrer" : undefined}
                    aria-current={isActive ? "page" : undefined}
                    aria-disabled={item.disabled || undefined}
                    onClick={(e) => handleSelectNavItem(item, itemKey, e)}
                    className={itemClass}
                  >
                    {inner}
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled={item.disabled}
                    aria-current={isActive ? "page" : undefined}
                    onClick={(e) => handleSelectNavItem(item, itemKey, e)}
                    className={cn(itemClass, "cursor-pointer bg-transparent border-0")}
                  >
                    {inner}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      );
    };

    // Render mobile recursive items
    const renderMobileItemsList = (list: NavbarItem[], depth = 0): ReactNode => (
      <ul
        className={cn(
          "m-0 flex list-none flex-col gap-1 p-0",
          depth > 0 && "ml-4 border-l border-[color:var(--dewix-color-border,#e2e8f0)] pl-3"
        )}
      >
        {list.map((item, idx) => {
          const itemKey = `${depth}-${getItemKey(item, idx)}`;
          if (item.type === "separator") {
            return (
              <li
                key={itemKey}
                role="separator"
                className="my-1 h-px bg-[color:var(--dewix-color-border,#e2e8f0)]"
              />
            );
          }
          if (item.type === "label") {
            return (
              <li
                key={itemKey}
                className="px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[color:var(--dewix-color-text-muted,#475569)]"
              >
                {item.label}
              </li>
            );
          }

          const hasChildren = Boolean(item.children && item.children.length > 0);
          const isExpanded = Boolean(expandedMobileGroups[itemKey]);
          const leafKey = getItemKey(item, idx);
          const isActive =
            item.active ??
            (currentActiveItem !== undefined && currentActiveItem === leafKey);

          if (hasChildren) {
            return (
              <li key={itemKey} className="flex flex-col gap-1">
                <button
                  type="button"
                  disabled={item.disabled}
                  aria-expanded={isExpanded}
                  onClick={() =>
                    setExpandedMobileGroups((prev) => ({
                      ...prev,
                      [itemKey]: !prev[itemKey],
                    }))
                  }
                  className={cn(
                    "flex w-full items-center justify-between rounded-[var(--dewix-radius-md,0.375rem)] px-3 py-2 text-left text-sm font-medium text-[color:var(--dewix-color-text,#0f172b)] hover:bg-[color:var(--dewix-color-surface,#f8fafc)] cursor-pointer",
                    item.disabled && "opacity-45 cursor-not-allowed"
                  )}
                >
                  <span className="inline-flex items-center gap-2">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  <ChevronDownIcon rotated={isExpanded} />
                </button>
                {isExpanded && renderMobileItemsList(item.children!, depth + 1)}
              </li>
            );
          }

          const mobileLeafClass = cn(
            "flex w-full items-center justify-between rounded-[var(--dewix-radius-md,0.375rem)] px-3 py-2 text-sm font-medium no-underline",
            isActive
              ? "bg-[color:var(--dewix-color-surface,#f8fafc)] text-[color:var(--dewix-color-primary,#000000)] font-semibold"
              : "text-[color:var(--dewix-color-text,#0f172b)] hover:bg-[color:var(--dewix-color-surface,#f8fafc)]",
            item.disabled && "opacity-45 pointer-events-none"
          );

          return (
            <li key={itemKey}>
              {item.href ? (
                <a
                  href={item.disabled ? undefined : item.href}
                  target={item.target ?? (item.external ? "_blank" : undefined)}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  aria-current={isActive ? "page" : undefined}
                  onClick={(e) => handleSelectNavItem(item, leafKey, e)}
                  className={mobileLeafClass}
                >
                  <span className="inline-flex items-center gap-2">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge}
                </a>
              ) : (
                <button
                  type="button"
                  disabled={item.disabled}
                  aria-current={isActive ? "page" : undefined}
                  onClick={(e) => handleSelectNavItem(item, leafKey, e)}
                  className={cn(mobileLeafClass, "cursor-pointer bg-transparent border-0 text-left")}
                >
                  <span className="inline-flex items-center gap-2">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    );

    const customWidthStyle: CSSProperties =
      width !== "full" && width !== "container" && width !== "custom"
        ? { width }
        : {};

    const resolvedStyle = resolveStyleProps(styleProps, {
      ...customWidthStyle,
      ...style,
    });

    return (
      <nav
        ref={setMergedRef}
        id={baseId}
        aria-label={ariaLabel}
        className={cn(
          navbarRootBaseClasses,
          navbarPositionClasses[position],
          navbarVariantClasses[variant],
          variant === "floating" && "my-2 max-w-6xl",
          showBorder === true && "border border-[color:var(--dewix-color-border,#e2e8f0)]",
          showBorder === false && "border-0",
          showShadow === true && "shadow-md",
          showShadow === false && "shadow-none",
          className
        )}
        style={resolvedStyle as CSSProperties}
        {...navRestProps}
      >
        <div
          className={cn(
            "flex w-full items-center justify-between gap-4",
            navbarSizeClasses[size],
            width === "container" && "mx-auto max-w-7xl"
          )}
        >
          {renderBrand()}

          {/* Desktop Navigation */}
          {items.length > 0 && (
            <div
              className={cn(
                "flex-1 items-center",
                responsive ? navbarDesktopVisibleClasses[mobileBreakpoint] : "flex",
                navbarPlacementClasses[placement]
              )}
            >
              {renderDesktopItems()}
            </div>
          )}

          {/* Desktop Actions & Profile */}
          <div
            className={cn(
              "items-center gap-3 shrink-0",
              responsive ? navbarDesktopVisibleClasses[mobileBreakpoint] : "flex"
            )}
          >
            {renderActions()}
            {renderProfile()}
          </div>

          {/* Mobile Hamburger Toggle */}
          {responsive && (
            <div
              className={cn(
                "items-center gap-2 shrink-0",
                navbarMobileToggleClasses[mobileBreakpoint]
              )}
            >
              {profile && renderProfile()}
              <button
                type="button"
                aria-expanded={isMobileOpen}
                aria-controls={mobileMenuId}
                aria-label={
                  isMobileOpen ? "Close navigation menu" : "Open navigation menu"
                }
                onClick={() => setMobileOpenState(!isMobileOpen)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--dewix-radius-md,0.375rem)] text-[color:var(--dewix-color-text,#0f172b)] hover:bg-[color:var(--dewix-color-surface,#f8fafc)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--dewix-color-primary,#000000)] cursor-pointer"
              >
                {isMobileOpen
                  ? (closeIcon ?? <CloseIcon />)
                  : (hamburgerIcon ?? <HamburgerIcon />)}
              </button>
            </div>
          )}
        </div>

        {/* Mobile Collapsible Navigation Panel */}
        {responsive && isMobileOpen && (
          <div
            id={mobileMenuId}
            className={cn(
              "border-t border-[color:var(--dewix-color-border,#e2e8f0)] bg-[color:var(--dewix-color-background,#ffffff)] px-4 py-4 shadow-lg",
              mobileBreakpoint === "sm" && "sm:hidden",
              mobileBreakpoint === "md" && "md:hidden",
              mobileBreakpoint === "lg" && "lg:hidden",
              mobileBreakpoint === "xl" && "xl:hidden"
            )}
          >
            <div className="flex flex-col gap-4">
              {items.length > 0 && renderMobileItemsList(items)}
              {actions && (
                <div className="border-t border-[color:var(--dewix-color-border,#e2e8f0)] pt-3">
                  {renderActions()}
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    );
  }
);
