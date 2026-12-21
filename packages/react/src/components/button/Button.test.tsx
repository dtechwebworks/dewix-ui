import { createRef, StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "./Button.js";
import type { ButtonSize, ButtonVariant } from "./Button.types.js";

afterEach(() => {
  cleanup();
});

describe("Button", () => {
  it("renders with default type='button', primary variant, and md size", () => {
    render(<Button>Get Started</Button>);
    const button = screen.getByRole("button", { name: "Get Started" });
    expect(button.getAttribute("type")).toBe("button");
    expect(button.className).toContain("bg-primary");
    expect(button.className).toContain("px-dewix-md");
  });

  it("renders all variants and sizes and supports fullWidth and className merging", () => {
    const variants: ButtonVariant[] = [
      "primary",
      "secondary",
      "outline",
      "ghost",
      "danger"
    ];
    const sizes: ButtonSize[] = ["sm", "md", "lg"];

    for (const variant of variants) {
      const { unmount } = render(<Button variant={variant}>{variant}</Button>);
      expect(screen.getByRole("button", { name: variant })).toBeTruthy();
      unmount();
    }

    for (const size of sizes) {
      const { unmount } = render(<Button size={size}>{size}</Button>);
      expect(screen.getByRole("button", { name: size })).toBeTruthy();
      unmount();
    }

    render(
      <Button fullWidth className="px-8 bg-surface">
        Custom
      </Button>
    );
    const custom = screen.getByRole("button", { name: "Custom" });
    expect(custom.className).toContain("w-full");
    // tailwind-merge deduplicates conflicting bg-* and px-* classes
    expect(custom.className).toContain("bg-surface");
    expect(custom.className).not.toContain("bg-primary");
    expect(custom.className).toContain("px-8");
    expect(custom.className).not.toContain("px-dewix-md");
  });

  it("forwards ref to the native HTMLButtonElement and supports type override", () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Button ref={ref} type="submit">
        Save
      </Button>
    );
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    expect(ref.current?.getAttribute("type")).toBe("submit");
  });

  it("handles disabled state with native disabled attribute and blocks clicks", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Disabled
      </Button>
    );
    const button = screen.getByRole("button", { name: "Disabled" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);

    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("keeps button focusable while loading, sets aria-disabled & aria-busy, and prevents activation", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Submitting
      </Button>
    );
    const button = screen.getByRole("button") as HTMLButtonElement;

    // Must remain focusable (not natively disabled)
    expect(button.disabled).toBe(false);
    expect(button.getAttribute("aria-disabled")).toBe("true");
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText("Loading")).toBeTruthy();

    button.focus();
    expect(document.activeElement).toBe(button);

    await user.click(button);
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("invokes onClick on click and keyboard activation when enabled, and works in SSR & StrictMode", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    const ssrHtml = renderToString(<Button>SSR Button</Button>);
    expect(ssrHtml).toContain("SSR Button");

    render(
      <StrictMode>
        <Button onClick={onClick}>Interactive</Button>
      </StrictMode>
    );
    const button = screen.getByRole("button", { name: "Interactive" });
    await user.click(button);
    button.focus();
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("applies direct styling props with consumer style precedence", () => {
    render(
      <Button
        background="#7c3aed"
        color="#ffffff"
        radius="12px"
        style={{ background: "#5b21b6" }}
      >
        Styled Button
      </Button>
    );
    const btn = screen.getByRole("button", { name: "Styled Button" });
    expect(btn.style.background).toBe("rgb(91, 33, 182)");
    expect(btn.style.color).toBe("rgb(255, 255, 255)");
    expect(btn.style.borderRadius).toBe("12px");
  });
});
