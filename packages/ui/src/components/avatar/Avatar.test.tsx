import { createRef, StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { darkTheme, dewixTheme, lightTheme } from "@dewix/theme";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DewixThemeScope } from "../../theme/DewixThemeScope.js";
import { Avatar, getAvatarInitials } from "./Avatar.js";
import { AvatarGroup } from "./AvatarGroup.js";
import type {
  AvatarColorScheme,
  AvatarRef,
  AvatarShape,
  AvatarSize
} from "./Avatar.types.js";

afterEach(() => {
  cleanup();
});

describe("Avatar and AvatarGroup", () => {
  it("generates initials safely for multi-word, single-word, Unicode, and whitespace-only names", () => {
    expect(getAvatarInitials("John Doe")).toBe("JD");
    expect(getAvatarInitials("John Michael Doe")).toBe("JD");
    expect(getAvatarInitials("Alice")).toBe("AL");
    expect(getAvatarInitials("José Álvarez")).toBe("JÁ");
    expect(getAvatarInitials("   ")).toBe("");
    expect(getAvatarInitials(undefined)).toBe("");
  });

  it("renders image, falls back on error to initials/fallback/placeholder, and resets error when src changes", () => {
    const { rerender } = render(
      <Avatar src="/broken.jpg" name="John Doe" loading="lazy" />
    );

    const img = screen.getByRole("img", { name: "John Doe" }) as HTMLImageElement;
    expect(img.getAttribute("src")).toBe("/broken.jpg");
    expect(img.getAttribute("loading")).toBe("lazy");

    // Image error -> shows JD initials
    fireEvent.error(img);
    expect(screen.getByRole("img", { name: "John Doe" }).tagName).toBe("SPAN");
    expect(screen.getByText("JD")).toBeTruthy();

    // Changing src resets error state and attempts new image
    rerender(<Avatar src="/fixed.jpg" name="John Doe" />);
    const fixedImg = screen.getByRole("img", { name: "John Doe" });
    expect(fixedImg.getAttribute("src")).toBe("/fixed.jpg");

    // Custom fallback when no name, and default placeholder when neither name nor fallback
    rerender(
      <div>
        <Avatar fallback={<span data-testid="custom-fb">?</span>} />
        <Avatar data-testid="anon-avatar" />
      </div>
    );
    expect(screen.getByTestId("custom-fb")).toBeTruthy();
    expect(screen.getByTestId("anon-avatar").querySelector("svg")).toBeTruthy();
  });

  it("supports all sizes, shapes, and colorSchemes", () => {
    const sizes: AvatarSize[] = ["xs", "sm", "md", "lg", "xl", "2xl"];
    const shapes: AvatarShape[] = ["circle", "rounded", "square"];
    const schemes: AvatarColorScheme[] = [
      "primary",
      "secondary",
      "success",
      "danger",
      "warning",
      "info",
      "neutral"
    ];

    for (const size of sizes) {
      const { unmount } = render(
        <Avatar data-testid={`sz-${size}`} size={size} name="AB" />
      );
      expect(screen.getByTestId(`sz-${size}`)).toBeTruthy();
      unmount();
    }

    for (const shape of shapes) {
      const { unmount } = render(
        <Avatar data-testid={`sh-${shape}`} shape={shape} name="AB" />
      );
      expect(screen.getByTestId(`sh-${shape}`).className).toContain(
        shape === "circle"
          ? "rounded-full"
          : shape === "rounded"
            ? "rounded-dewix-md"
            : "rounded-none"
      );
      unmount();
    }

    for (const colorScheme of schemes) {
      const { unmount } = render(
        <Avatar
          data-testid={`cs-${colorScheme}`}
          colorScheme={colorScheme}
          name="AB"
        />
      );
      expect(screen.getByTestId(`cs-${colorScheme}`)).toBeTruthy();
      unmount();
    }
  });

  it("renders clickable button avatar with keyboard activation and forwards refs", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const spanRef = createRef<AvatarRef>();
    const btnRef = createRef<AvatarRef>();

    render(
      <div>
        <Avatar ref={spanRef} name="Static User" />
        <Avatar ref={btnRef} name="Interactive User" onClick={onClick} />
      </div>
    );

    expect(spanRef.current).toBeInstanceOf(HTMLSpanElement);
    expect(btnRef.current).toBeInstanceOf(HTMLButtonElement);

    const btn = screen.getByRole("button", { name: "Interactive User" });
    await user.click(btn);
    btn.focus();
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("renders AvatarGroup with max, +N overflow, spacing, empty group, invalid max, custom children, themes, SSR, and StrictMode", () => {
    const groupRef = createRef<HTMLDivElement>();
    render(
      <StrictMode>
        <DewixThemeScope theme={dewixTheme}>
          <AvatarGroup ref={groupRef} max={3} size="sm" spacing="overlap">
            <Avatar name="John Doe" />
            <Avatar name="Jane Smith" />
            <Avatar name="Alex Morgan" />
            <Avatar name="Sam Wilson" />
            <Avatar name="Chris Lee" />
          </AvatarGroup>
        </DewixThemeScope>
        <DewixThemeScope theme={lightTheme}>
          <AvatarGroup spacing="comfortable" shape="rounded" max={-1}>
            <span data-testid="custom-child">Custom</span>
          </AvatarGroup>
        </DewixThemeScope>
        <DewixThemeScope theme={darkTheme}>
          <AvatarGroup aria-label="Empty team" />
        </DewixThemeScope>
      </StrictMode>
    );

    expect(groupRef.current).toBeInstanceOf(HTMLDivElement);
    expect(groupRef.current?.getAttribute("role")).toBe("group");
    expect(screen.getByText("+2")).toBeTruthy();
    expect(screen.getByLabelText("2 more")).toBeTruthy();
    expect(screen.getByTestId("custom-child")).toBeTruthy();
    expect(screen.getByRole("group", { name: "Empty team" })).toBeTruthy();

    const ssrHtml = renderToString(
      <AvatarGroup max={2}>
        <Avatar name="One User" />
        <Avatar name="Two User" />
        <Avatar name="Three User" />
      </AvatarGroup>
    );
    expect(ssrHtml).toContain("OU");
    expect(ssrHtml).toContain("1 more");
  });

  it("sets role='img' on fallback only when an accessible name exists and preserves styling precedence", () => {
    const { container } = render(
      <div>
        <Avatar name="Jane Doe" />
        <Avatar aria-label="Custom Label" />
        <Avatar data-testid="anon-avatar" />
        <Avatar src="/pic.jpg" alt="Photo" />
        <Avatar
          name="Styled"
          background="#1e293b"
          color="#f8fafc"
          radius="12px"
          style={{ background: "#0f172a" }}
        />
      </div>
    );

    expect(screen.getByRole("img", { name: "Jane Doe" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Custom Label" })).toBeTruthy();
    expect(screen.getByTestId("anon-avatar").getAttribute("role")).toBeNull();
    expect(screen.getByRole("img", { name: "Photo" }).tagName).toBe("IMG");

    const styled = screen.getByRole("img", { name: "Styled" });
    expect(styled.style.background).toBe("rgb(15, 23, 42)");
    expect(styled.style.color).toBe("rgb(248, 250, 252)");
    expect(styled.style.borderRadius).toBe("12px");
    expect(container.querySelectorAll('[role="img"]').length).toBeGreaterThanOrEqual(3);
  });
});
