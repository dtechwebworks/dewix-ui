import {
  createContext,
  forwardRef,
  Fragment,
  isValidElement,
  useContext,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type ReactNode
} from "react";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import { DropdownMenu } from "../dropdown-menu/DropdownMenu.js";
import type { DropdownMenuItemConfig } from "../dropdown-menu/DropdownMenu.types.js";
import {
  BREADCRUMB_CURRENT_BASE_CLASSES,
  BREADCRUMB_CURRENT_VARIANT_CLASSES,
  BREADCRUMB_DISABLED_CLASSES,
  BREADCRUMB_ITEM_BASE_CLASSES,
  BREADCRUMB_LINK_BASE_CLASSES,
  BREADCRUMB_LINK_VARIANT_CLASSES,
  BREADCRUMB_LIST_BASE_CLASSES,
  BREADCRUMB_NAV_CLASSES,
  BREADCRUMB_OVERFLOW_BUTTON_CLASSES,
  BREADCRUMB_SEPARATOR_CLASSES,
  BREADCRUMB_SIZE_CLASSES
} from "./Breadcrumb.styles.js";
import type {
  BreadcrumbCurrentProps,
  BreadcrumbItemData,
  BreadcrumbItemProps,
  BreadcrumbLinkProps,
  BreadcrumbListProps,
  BreadcrumbProps,
  BreadcrumbSeparatorProps,
  BreadcrumbSeparatorType,
  BreadcrumbSize,
  BreadcrumbVariant
} from "./Breadcrumb.types.js";

function renderBuiltinSeparator(
  separator: BreadcrumbSeparatorType | ReactNode
): ReactNode {
  switch (separator) {
    case "slash":
      return "/";
    case "greater-than":
      return ">";
    case "dot":
      return "•";
    case "arrow":
      return "→";
    case "chevron":
      return (
        <svg
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className="h-3.5 w-3.5"
        >
          <path
            d="M6 4l4 4-4 4"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return separator;
  }
}

interface BreadcrumbContextValue {
  variant: BreadcrumbVariant;
  size: BreadcrumbSize;
  separator: BreadcrumbSeparatorType | ReactNode;
  gap?: CSSProperties["gap"];
  listClassName?: string;
  linkClassName?: string;
  linkStyle?: CSSProperties;
  currentClassName?: string;
  currentStyle?: CSSProperties;
  separatorClassName?: string;
  separatorStyle?: CSSProperties;
}

const BreadcrumbContext = createContext<BreadcrumbContextValue>({
  variant: "default",
  size: "md",
  separator: "slash"
});

const BreadcrumbList = forwardRef<HTMLOListElement, BreadcrumbListProps>(
  function BreadcrumbList({ children, className, style, ...rest }, ref) {
    const { size, gap, listClassName } = useContext(BreadcrumbContext);
    return (
      <ol
        ref={ref}
        style={{
          ...(gap !== undefined ? { gap } : {}),
          ...style
        }}
        className={cn(
          BREADCRUMB_LIST_BASE_CLASSES,
          BREADCRUMB_SIZE_CLASSES[size],
          listClassName,
          className
        )}
        {...rest}
      >
        {children}
      </ol>
    );
  }
);
BreadcrumbList.displayName = "Breadcrumb.List";

const BreadcrumbItem = forwardRef<HTMLLIElement, BreadcrumbItemProps>(
  function BreadcrumbItem({ children, className, ...rest }, ref) {
    return (
      <li
        ref={ref}
        className={cn(BREADCRUMB_ITEM_BASE_CLASSES, className)}
        {...rest}
      >
        {children}
      </li>
    );
  }
);
BreadcrumbItem.displayName = "Breadcrumb.Item";

const BreadcrumbLink = forwardRef<HTMLAnchorElement, BreadcrumbLinkProps>(
  function BreadcrumbLink(
    {
      children,
      disabled = false,
      icon,
      href,
      onClick,
      className,
      style,
      ...rest
    },
    ref
  ) {
    const { variant, linkClassName, linkStyle } =
      useContext(BreadcrumbContext);

    const handleClick = (event: ReactMouseEvent<HTMLAnchorElement>) => {
      if (disabled) {
        event.preventDefault();
        return;
      }
      onClick?.(event);
    };

    return (
      <a
        ref={ref}
        href={disabled ? undefined : href}
        aria-disabled={disabled || undefined}
        onClick={handleClick}
        style={{ ...linkStyle, ...style }}
        className={cn(
          BREADCRUMB_LINK_BASE_CLASSES,
          BREADCRUMB_LINK_VARIANT_CLASSES[variant],
          disabled && BREADCRUMB_DISABLED_CLASSES,
          linkClassName,
          className
        )}
        {...rest}
      >
        {icon && (
          <span className="inline-flex shrink-0 items-center" aria-hidden="true">
            {icon}
          </span>
        )}
        <span className="truncate">{children}</span>
      </a>
    );
  }
);
BreadcrumbLink.displayName = "Breadcrumb.Link";

const BreadcrumbCurrent = forwardRef<HTMLSpanElement, BreadcrumbCurrentProps>(
  function BreadcrumbCurrent(
    { children, icon, className, style, ...rest },
    ref
  ) {
    const { variant, currentClassName, currentStyle } =
      useContext(BreadcrumbContext);

    return (
      <span
        ref={ref}
        aria-current="page"
        style={{ ...currentStyle, ...style }}
        className={cn(
          BREADCRUMB_CURRENT_BASE_CLASSES,
          BREADCRUMB_CURRENT_VARIANT_CLASSES[variant],
          currentClassName,
          className
        )}
        {...rest}
      >
        {icon && (
          <span className="inline-flex shrink-0 items-center" aria-hidden="true">
            {icon}
          </span>
        )}
        <span className="truncate">{children}</span>
      </span>
    );
  }
);
BreadcrumbCurrent.displayName = "Breadcrumb.Current";

const BreadcrumbSeparator = forwardRef<
  HTMLLIElement,
  BreadcrumbSeparatorProps
>(function BreadcrumbSeparator({ children, className, style, ...rest }, ref) {
  const { separator, separatorClassName, separatorStyle } =
    useContext(BreadcrumbContext);

  return (
    <li
      ref={ref}
      aria-hidden="true"
      style={{ ...separatorStyle, ...style }}
      className={cn(
        BREADCRUMB_SEPARATOR_CLASSES,
        separatorClassName,
        className
      )}
      {...rest}
    >
      {children ?? renderBuiltinSeparator(separator)}
    </li>
  );
});
BreadcrumbSeparator.displayName = "Breadcrumb.Separator";

function mapToDropdownItems(
  list: BreadcrumbItemData[]
): DropdownMenuItemConfig[] {
  return list.map((item) => ({
    label: item.label,
    startIcon: item.icon,
    disabled: item.disabled,
    onSelect: () => {
      if (item.disabled) return;
      item.onClick?.();
      if (!item.onClick && item.href && typeof window !== "undefined") {
        window.location.assign(item.href);
      }
    }
  }));
}

const BreadcrumbRoot = forwardRef<HTMLElement, BreadcrumbProps>(
  function Breadcrumb(
    {
      items,
      children,
      separator = "slash",
      variant = "default",
      size = "md",
      gap,
      maxItems,
      itemsBeforeCollapse = 1,
      itemsAfterCollapse = 1,
      collapseTrigger,
      collapseOpen,
      onCollapseOpenChange,
      ariaLabel = "Breadcrumb",
      listClassName,
      linkClassName,
      linkStyle,
      currentClassName,
      currentStyle,
      separatorClassName,
      separatorStyle,
      overflowClassName,
      overflowStyle,
      dropdownClassName,
      dropdownStyle,
      className,
      style,
      ...rest
    },
    ref
  ) {
    const { styleProps, restProps } = extractStyleProps(
      rest as Record<string, unknown>
    );
    const navStyle = resolveStyleProps(styleProps, style);

    const ctxValue: BreadcrumbContextValue = {
      variant,
      size,
      separator,
      gap,
      listClassName,
      linkClassName,
      linkStyle,
      currentClassName,
      currentStyle,
      separatorClassName,
      separatorStyle
    };

    const renderDataItem = (item: BreadcrumbItemData, isLast: boolean) => {
      const isCurrent = Boolean(item.current ?? isLast);

      const mainNode = isCurrent ? (
        <BreadcrumbCurrent icon={item.icon}>{item.label}</BreadcrumbCurrent>
      ) : item.href !== undefined ? (
        <BreadcrumbLink
          href={item.href}
          icon={item.icon}
          disabled={item.disabled}
          onClick={() => item.onClick?.()}
        >
          {item.label}
        </BreadcrumbLink>
      ) : item.onClick ? (
        <button
          type="button"
          disabled={item.disabled}
          onClick={() => !item.disabled && item.onClick?.()}
          style={linkStyle}
          className={cn(
            BREADCRUMB_LINK_BASE_CLASSES,
            BREADCRUMB_LINK_VARIANT_CLASSES[variant],
            item.disabled && BREADCRUMB_DISABLED_CLASSES,
            linkClassName
          )}
        >
          {item.icon && (
            <span className="inline-flex shrink-0 items-center" aria-hidden="true">
              {item.icon}
            </span>
          )}
          <span className="truncate">{item.label}</span>
        </button>
      ) : (
        <span
          aria-disabled={item.disabled || undefined}
          style={linkStyle}
          className={cn(
            BREADCRUMB_LINK_BASE_CLASSES,
            BREADCRUMB_LINK_VARIANT_CLASSES[variant],
            "cursor-default",
            item.disabled && BREADCRUMB_DISABLED_CLASSES,
            linkClassName
          )}
        >
          {item.icon && (
            <span className="inline-flex shrink-0 items-center" aria-hidden="true">
              {item.icon}
            </span>
          )}
          <span className="truncate">{item.label}</span>
        </span>
      );

      return (
        <BreadcrumbItem>
          {mainNode}
          {item.children && item.children.length > 0 && !item.disabled && (
            <DropdownMenu
              items={mapToDropdownItems(item.children)}
              className={dropdownClassName}
              style={dropdownStyle}
              trigger={
                <button
                  type="button"
                  aria-label={`Sub-items for ${typeof item.label === "string" ? item.label : "item"}`}
                  className={BREADCRUMB_OVERFLOW_BUTTON_CLASSES}
                >
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                    className="h-3 w-3"
                  >
                    <path
                      d="M4 6l4 4 4-4"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              }
            />
          )}
        </BreadcrumbItem>
      );
    };

    const renderDataItems = (list: BreadcrumbItemData[]) => {
      if (list.length === 0) return null;

      const shouldCollapse =
        maxItems !== undefined && maxItems >= 2 && list.length > maxItems;

      if (!shouldCollapse) {
        return (
          <BreadcrumbList>
            {list.map((item, idx) => (
              <Fragment key={idx}>
                {idx > 0 && <BreadcrumbSeparator />}
                {renderDataItem(item, idx === list.length - 1)}
              </Fragment>
            ))}
          </BreadcrumbList>
        );
      }

      const beforeCount = Math.max(
        0,
        Math.min(itemsBeforeCollapse, maxItems - 1)
      );
      const afterCount = Math.max(
        1,
        Math.min(itemsAfterCollapse, list.length - beforeCount)
      );
      const beforeItems = list.slice(0, beforeCount);
      const hiddenItems = list.slice(beforeCount, list.length - afterCount);
      const afterItems = list.slice(list.length - afterCount);

      const overflowTriggerEl = isValidElement(collapseTrigger) ? (
        collapseTrigger
      ) : (
        <button
          type="button"
          aria-label="Show hidden breadcrumbs"
          style={overflowStyle}
          className={cn(BREADCRUMB_OVERFLOW_BUTTON_CLASSES, overflowClassName)}
        >
          {collapseTrigger ?? "…"}
        </button>
      );

      return (
        <BreadcrumbList>
          {beforeItems.map((item, idx) => (
            <Fragment key={`b-${idx}`}>
              {idx > 0 && <BreadcrumbSeparator />}
              {renderDataItem(item, false)}
            </Fragment>
          ))}

          {hiddenItems.length > 0 && (
            <>
              {beforeItems.length > 0 && <BreadcrumbSeparator />}
              <BreadcrumbItem>
                <DropdownMenu
                  open={collapseOpen}
                  onOpenChange={onCollapseOpenChange}
                  items={mapToDropdownItems(hiddenItems)}
                  className={dropdownClassName}
                  style={dropdownStyle}
                  trigger={overflowTriggerEl}
                />
              </BreadcrumbItem>
            </>
          )}

          {afterItems.map((item, idx) => {
            const globalIdx = list.length - afterItems.length + idx;
            return (
              <Fragment key={`a-${idx}`}>
                {(beforeItems.length > 0 || hiddenItems.length > 0 || idx > 0) && (
                  <BreadcrumbSeparator />
                )}
                {renderDataItem(item, globalIdx === list.length - 1)}
              </Fragment>
            );
          })}
        </BreadcrumbList>
      );
    };

    return (
      <BreadcrumbContext.Provider value={ctxValue}>
        <nav
          ref={ref}
          aria-label={ariaLabel}
          data-variant={variant}
          data-size={size}
          style={navStyle}
          className={cn(BREADCRUMB_NAV_CLASSES, className)}
          {...restProps}
        >
          {items !== undefined ? renderDataItems(items) : children}
        </nav>
      </BreadcrumbContext.Provider>
    );
  }
);

export const Breadcrumb = BreadcrumbRoot;
Breadcrumb.displayName = "Breadcrumb";
