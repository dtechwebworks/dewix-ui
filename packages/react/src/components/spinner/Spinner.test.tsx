import { createRef, StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Spinner, SpinnerOverlay } from "./Spinner.js";
import type {
  SpinnerLabelPosition,
  SpinnerSize,
  SpinnerVariant
} from "./Spinner.types.js";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Spinner", () => {
  it("renders all 7 variants, all 5 preset sizes, custom dimensions, colors, and styling precedence", () => {
    const variants: SpinnerVariant[] = [
      "circular",
      "dots",
      "bars",
      "ring",
      "dual-ring",
      "pulse",
      "orbit"
    ];
    const sizes: SpinnerSize[] = ["xs", "sm", "md", "lg", "xl"];
    const ref = createRef<HTMLDivElement>();

    const { rerender } = render(
      <Spinner
        ref={ref}
        variant="circular"
        size={40}
        thickness={4}
        speed={500}
        color="#7c3aed"
        trackColor="#ede9fe"
        padding="8px"
        style={{ padding: "12px" }}
      />
    );

    const spinner = ref.current!;
    expect(spinner).toBeInstanceOf(HTMLDivElement);
    expect(spinner.getAttribute("role")).toBe("status");
    expect(spinner.getAttribute("aria-label")).toBe("Loading");
    expect(spinner.style.padding).toBe("12px");

    const svg = spinner.querySelector("svg")!;
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.getAttribute("width")).toBe("40px");
    expect(svg.style.animation).toContain("500ms");

    for (const v of variants) {
      for (const s of sizes) {
        rerender(<Spinner variant={v} size={s} color="#059669" />);
        const status = screen.getByRole("status");
        expect(status.getAttribute("data-variant")).toBe(v);
        expect(status.getAttribute("data-size")).toBe(s);
      }
    }
  });

  it("supports labels in all four positions, ARIA labelling, and reduced-motion", () => {
    const positions: SpinnerLabelPosition[] = ["top", "bottom", "left", "right"];

    const { rerender } = render(
      <Spinner label="Fetching data..." labelPosition="bottom" labelGap={12} />
    );

    const status = screen.getByRole("status", { name: "Fetching data..." });
    expect(status.getAttribute("aria-labelledby")).toBeTruthy();
    expect(status.style.gap).toBe("12px");

    for (const pos of positions) {
      rerender(<Spinner label="Loading" labelPosition={pos} />);
      expect(screen.getByRole("status", { name: "Loading" })).toBeTruthy();
    }

    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    rerender(<Spinner variant="ring" label="Reduced" />);
    const animated = screen
      .getByRole("status")
      .querySelector('[data-spinner-animated="true"]') as HTMLElement;
    expect(animated.style.animation).toBe("");
  });

  it("supports SpinnerOverlay, StrictMode, and SSR", () => {
    const { rerender } = render(
      <StrictMode>
        <div className="relative h-40 w-40">
          <SpinnerOverlay
            position="fixed"
            backdropColor="rgba(15, 23, 42, 0.5)"
            blur
            zIndex={1800}
            label="Saving workspace..."
          />
        </div>
      </StrictMode>
    );

    const overlay = document.querySelector('[data-spinner-overlay="true"]') as HTMLElement;
    expect(overlay.getAttribute("data-position")).toBe("fixed");
    expect(overlay.style.zIndex).toBe("1800");
    expect(overlay.className).toContain("backdrop-blur-sm");
    expect(screen.getByRole("status", { name: "Saving workspace..." })).toBeTruthy();

    rerender(
      <SpinnerOverlay open={false} label="Hidden" />
    );
    expect(document.querySelector('[data-spinner-overlay="true"]')).toBeNull();

    const html = renderToString(
      <SpinnerOverlay label="SSR Loading">
        <Spinner variant="dots" label="SSR Dots" />
      </SpinnerOverlay>
    );
    expect(html).toContain("SSR Dots");
  });
});
