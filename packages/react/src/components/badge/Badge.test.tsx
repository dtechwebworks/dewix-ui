import { createRef, StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { darkTheme, dewixTheme, lightTheme } from "@dewix/theme";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DewixThemeScope } from "../../theme/DewixThemeScope.js";
import { Badge } from "./Badge.js";
import type {
  BadgeColorScheme,
  BadgeRadius,
  BadgeSize,
  BadgeStatus,
  BadgeVariant
} from "./Badge.types.js";

afterEach(() => {
  cleanup();
});

describe("Badge", () => {
  it("renders children with default soft/primary/md/full styling and no interactive button role", () => {
    render(<Badge>Active</Badge>);
    const badge = screen.getByText("Active").closest("span")
      ?.parentElement as HTMLSpanElement;
    expect(badge.tagName).toBe("SPAN");
    expect(badge.className).toContain("inline-flex");
    expect(badge.className).toContain("rounded-full");
    expect(badge.className).toContain("h-6");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("renders all variants, colorSchemes, sizes, radiuses, and status mappings", () => {
    const variants: BadgeVariant[] = [
      "solid",
      "soft",
      "outline",
      "subtle",
      "dot"
    ];
    const schemes: BadgeColorScheme[] = [
      "primary",
      "secondary",
      "success",
      "danger",
      "warning",
      "info",
      "neutral"
    ];
    const sizes: BadgeSize[] = ["sm", "md", "lg"];
    const radiuses: BadgeRadius[] = ["sm", "md", "lg", "full"];
    const statuses: BadgeStatus[] = [
      "success",
      "error",
      "warning",
      "info",
      "pending"
    ];

    for (const variant of variants) {
      for (const colorScheme of schemes) {
        const { unmount } = render(
          <Badge variant={variant} colorScheme={colorScheme}>
            {`${variant}-${colorScheme}`}
          </Badge>
        );
        expect(screen.getByText(`${variant}-${colorScheme}`)).toBeTruthy();
        unmount();
      }
    }

    for (const size of sizes) {
      const { unmount } = render(<Badge size={size}>{`size-${size}`}</Badge>);
      const el = screen.getByText(`size-${size}`).parentElement as HTMLElement;
      expect(el.className).toContain(
        size === "sm" ? "h-5" : size === "md" ? "h-6" : "h-7"
      );
      unmount();
    }

    for (const radius of radiuses) {
      const { unmount } = render(
        <Badge radius={radius}>{`radius-${radius}`}</Badge>
      );
      const el = screen.getByText(`radius-${radius}`).parentElement as HTMLElement;
      expect(el.className).toContain(
        radius === "full" ? "rounded-full" : `rounded-dewix-${radius}`
      );
      unmount();
    }

    for (const status of statuses) {
      const { unmount } = render(<Badge status={status}>{status}</Badge>);
      expect(screen.getByText(status)).toBeTruthy();
      unmount();
    }
  });

  it("renders startIcon, endIcon, dot indicator, and block layout with aria-hidden decorative wrappers", () => {
    render(
      <Badge
        variant="dot"
        colorScheme="success"
        block
        startIcon={<span data-testid="start-ic">★</span>}
        endIcon={<span data-testid="end-ic">→</span>}
        className="custom-badge"
      >
        Online
      </Badge>
    );

    const badge = screen.getByText("Online").parentElement as HTMLElement;
    expect(badge.className).toContain("flex w-full");
    expect(badge.className).toContain("custom-badge");
    expect(
      screen.getByTestId("start-ic").parentElement?.getAttribute("aria-hidden")
    ).toBe("true");
    expect(
      screen.getByTestId("end-ic").parentElement?.getAttribute("aria-hidden")
    ).toBe("true");
  });

  it("supports removable badges via click and keyboard and blocks removal when disabled", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    const onDisabledRemove = vi.fn();

    render(
      <div>
        <Badge colorScheme="primary" onRemove={onRemove}>
          React
        </Badge>
        <Badge
          colorScheme="danger"
          disabled
          removeLabel="Remove disabled tag"
          onRemove={onDisabledRemove}
        >
          Locked
        </Badge>
      </div>
    );

    const removeBtn = screen.getByRole("button", { name: "Remove React" });
    await user.click(removeBtn);
    removeBtn.focus();
    await user.keyboard("{Enter}");
    expect(onRemove).toHaveBeenCalledTimes(2);

    const disabledBtn = screen.getByRole("button", {
      name: "Remove disabled tag"
    }) as HTMLButtonElement;
    expect(disabledBtn.disabled).toBe(true);
    await user.click(disabledBtn);
    expect(onDisabledRemove).not.toHaveBeenCalled();
  });

  it("supports forwardRef, DewixThemeScope themes, SSR, and StrictMode", () => {
    const ref = createRef<HTMLSpanElement>();
    render(
      <StrictMode>
        <DewixThemeScope theme={dewixTheme}>
          <Badge ref={ref}>Brand</Badge>
        </DewixThemeScope>
        <DewixThemeScope theme={lightTheme}>
          <Badge variant="solid">Light</Badge>
        </DewixThemeScope>
        <DewixThemeScope theme={darkTheme}>
          <Badge variant="outline" colorScheme="info">
            Dark
          </Badge>
        </DewixThemeScope>
      </StrictMode>
    );

    expect(ref.current).toBeInstanceOf(HTMLSpanElement);
    expect(ref.current?.textContent).toBe("Brand");

    const ssrHtml = renderToString(
      <Badge variant="soft" colorScheme="success">
        SSR Active
      </Badge>
    );
    expect(ssrHtml).toContain("SSR Active");
  });

  it("applies direct styling props with consumer style precedence", () => {
    const { container } = render(
      <Badge
        background="#1e293b"
        color="#f8fafc"
        padding="6px 12px"
        style={{ background: "#0f172a" }}
      >
        Styled Badge
      </Badge>
    );
    const badge = container.firstElementChild as HTMLElement;
    expect(badge.style.background).toBe("rgb(15, 23, 42)");
    expect(badge.style.color).toBe("rgb(248, 250, 252)");
    expect(badge.style.padding).toBe("6px 12px");
  });
});
