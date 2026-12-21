import { createRef, StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Progress } from "./Progress.js";
import type { ProgressAppearance, ProgressSize } from "./Progress.types.js";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Progress", () => {
  it("renders linear progress with clamped/decimal values, ARIA attributes, labels, and custom value formatters", () => {
    const rootRef = createRef<HTMLDivElement>();

    const { rerender } = render(
      <Progress
        ref={rootRef}
        value={65}
        label="Uploading files"
        showValue
      />
    );

    expect(rootRef.current).toBeInstanceOf(HTMLDivElement);
    const bar = screen.getByRole("progressbar", { name: "Uploading files" });
    expect(bar.getAttribute("aria-valuenow")).toBe("65");
    expect(bar.getAttribute("aria-valuemin")).toBe("0");
    expect(bar.getAttribute("aria-valuemax")).toBe("100");
    expect(screen.getByText("65%")).toBeTruthy();

    const indicator = bar.querySelector('[data-progress-indicator="true"]') as HTMLElement;
    expect(indicator.style.width).toBe("65%");

    // Clamping above max and below min + custom min/max + decimal
    rerender(<Progress value={150} min={0} max={100} showValue label="Clamped High" />);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("100");
    expect(screen.getByText("100%")).toBeTruthy();

    rerender(<Progress value={-10} min={0} max={100} showValue label="Clamped Low" />);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("0");
    expect(screen.getByText("0%")).toBeTruthy();

    rerender(
      <Progress
        value={33.33}
        min={0}
        max={100}
        label="Decimal"
        renderValue={(pct) => `${pct.toFixed(1)}%`}
      />
    );
    expect(screen.getByText("33.3%")).toBeTruthy();

    // valueLabel, startContent, endContent, disabled
    rerender(
      <Progress
        value={85}
        label="Storage used"
        valueLabel="85 GB / 100 GB"
        startContent={<span>Start</span>}
        endContent={<span>End</span>}
        disabled
      />
    );
    expect(screen.getByRole("progressbar").getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByText("85 GB / 100 GB")).toBeTruthy();
    expect(screen.getByText("Start")).toBeTruthy();
    expect(screen.getByText("End")).toBeTruthy();
  });

  it("renders circular SVG progress with accurate stroke calculations, custom size/thickness, and centered content", () => {
    const { rerender } = render(
      <Progress
        variant="circular"
        value={75}
        size={100}
        thickness={8}
        color="#7c3aed"
        background="#ede9fe"
        showValue
      />
    );

    const bar = screen.getByRole("progressbar");
    const svg = bar.querySelector("svg")!;
    expect(svg.getAttribute("width")).toBe("100");
    expect(svg.getAttribute("height")).toBe("100");

    const circles = svg.querySelectorAll("circle");
    expect(circles).toHaveLength(2);
    expect(circles[0]!.getAttribute("stroke")).toBe("#ede9fe");
    expect(circles[1]!.getAttribute("stroke")).toBe("#7c3aed");
    expect(circles[1]!.getAttribute("stroke-linecap")).toBe("round");

    // radius = (100 - 8)/2 = 46, circumference = 2 * PI * 46 ~= 289.0265
    const circ = Number(circles[1]!.getAttribute("stroke-dasharray"));
    const offset = Number(circles[1]!.getAttribute("stroke-dashoffset"));
    expect(circ).toBeCloseTo(2 * Math.PI * 46, 2);
    expect(offset).toBeCloseTo(circ * 0.25, 2);
    expect(screen.getByText("75%")).toBeTruthy();

    // Custom centered children
    rerender(
      <Progress variant="circular" value={50} size="lg">
        <span>Half</span>
      </Progress>
    );
    expect(screen.getByText("Half")).toBeTruthy();
  });

  it("supports indeterminate mode, all sizes and appearances, custom styling precedence, reduced motion, StrictMode, and SSR", () => {
    const sizes: ProgressSize[] = ["xs", "sm", "md", "lg", "xl"];
    const appearances: ProgressAppearance[] = ["default", "striped", "animated", "gradient"];

    const { rerender } = render(
      <StrictMode>
        <Progress
          variant="linear"
          indeterminate
          showValue
          color="#7c3aed"
          background="#ede9fe"
        />
      </StrictMode>
    );

    const indetBar = screen.getByRole("progressbar");
    expect(indetBar.getAttribute("aria-valuenow")).toBeNull();
    expect(indetBar.getAttribute("data-indeterminate")).toBe("true");
    // Indeterminate hides percentage display
    expect(screen.queryByText("0%")).toBeNull();

    // Styling precedence: trackColor/indicatorColor override background/color, consumer style overrides root
    rerender(
      <Progress
        value={45}
        color="#7c3aed"
        indicatorColor="#059669"
        background="#ede9fe"
        trackColor="var(--my-track-color)"
        radius="12px"
        height="12px"
        padding="4px"
        style={{ padding: "10px" }}
      />
    );

    const styledBar = screen.getByRole("progressbar");
    expect(styledBar.style.padding).toBe("10px");
    const track = styledBar.querySelector('[data-progress-track="true"]') as HTMLElement;
    const indicator = styledBar.querySelector('[data-progress-indicator="true"]') as HTMLElement;
    expect(track.style.background).toBe("var(--my-track-color)");
    expect(track.style.height).toBe("12px");
    expect(track.style.borderRadius).toBe("12px");
    expect(indicator.style.background).toBe("rgb(5, 150, 105)");

    // All sizes & appearances
    for (const sz of sizes) {
      for (const app of appearances) {
        rerender(
          <Progress value={50} size={sz} appearance={app} variant="linear" />
        );
        expect(screen.getByRole("progressbar").getAttribute("data-appearance")).toBe(app);
      }
    }

    // Reduced motion disables animated stripes
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    rerender(<Progress value={50} appearance="animated" variant="linear" />);
    const reducedIndicator = screen
      .getByRole("progressbar")
      .querySelector('[data-progress-indicator="true"]') as HTMLElement;
    expect(reducedIndicator.style.animation).toBe("");

    // SSR smoke check
    const html = renderToString(
      <Progress value={40} label="SSR Progress" showValue />
    );
    expect(html).toContain("SSR Progress");
    expect(html).toContain("40%");
  });

  it("supports presentation layouts (card, popup, inline, dashboard, stacked), title/description/value positioning, and dismissible popup", () => {
    const onDismiss = vi.fn();

    const { rerender } = render(
      <Progress
        value={72}
        layout="card"
        variant="circular"
        title="Storage Usage"
        description="72 GB of 100 GB used"
        showValue
        cardPadding="20px"
        cardRadius="16px"
        cardWidth="320px"
        footer={<span>Upgrade plan</span>}
      />
    );

    const cardBar = screen.getByRole("progressbar", { name: "Storage Usage" });
    expect(cardBar.getAttribute("data-layout")).toBe("card");
    expect(cardBar.getAttribute("data-variant")).toBe("circular");
    expect(cardBar.style.padding).toBe("20px");
    expect(cardBar.style.borderRadius).toBe("16px");
    expect(cardBar.style.width).toBe("320px");
    expect(screen.getByText("72 GB of 100 GB used")).toBeTruthy();
    expect(screen.getByText("Upgrade plan")).toBeTruthy();

    // Popup layout with dismissible button
    rerender(
      <Progress
        value={40}
        layout="popup"
        popupPosition="top-right"
        popupTitle="Uploading"
        popupDescription="2 of 5 files"
        dismissible
        onDismiss={onDismiss}
        showValue
      />
    );
    const popupBar = screen.getByRole("progressbar", { name: "Uploading" });
    expect(popupBar.getAttribute("data-layout")).toBe("popup");
    expect(popupBar.getAttribute("data-popup-position")).toBe("top-right");
    screen.getByRole("button", { name: "Dismiss progress" }).click();
    expect(onDismiss).toHaveBeenCalledTimes(1);

    // Stacked layout with segments
    rerender(
      <Progress
        layout="stacked"
        title="Disk Breakdown"
        segments={[
          { value: 30, color: "#7c3aed", label: "Apps" },
          { value: 25, color: "#059669", label: "Media" }
        ]}
      />
    );
    expect(screen.getByRole("progressbar").getAttribute("data-layout")).toBe("stacked");
    expect(document.querySelectorAll('[data-progress-segment="true"]')).toHaveLength(2);
    expect(screen.getByText("Apps")).toBeTruthy();
    expect(screen.getByText("Media")).toBeTruthy();

    // Overlay title & center value + hidden value
    rerender(
      <Progress
        value={50}
        title="Syncing"
        titlePosition="overlay"
        showValue
        valuePosition="center"
      />
    );
    expect(screen.getByText("Syncing")).toBeTruthy();
    expect(screen.getByText("50%")).toBeTruthy();

    rerender(
      <Progress
        value={50}
        title="Hidden Value"
        showValue
        valuePosition="hidden"
      />
    );
    expect(screen.queryByText("50%")).toBeNull();

    // Inline and dashboard layouts
    rerender(<Progress value={60} layout="inline" title="Inline" showValue valuePosition="end" />);
    expect(screen.getByRole("progressbar").getAttribute("data-layout")).toBe("inline");

    rerender(<Progress value={88} layout="dashboard" title="CPU Load" showValue />);
    expect(screen.getByRole("progressbar").getAttribute("data-layout")).toBe("dashboard");
  });
});
