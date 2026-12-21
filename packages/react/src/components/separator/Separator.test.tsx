import { createRef, StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Separator } from "./Separator.js";
import type { SeparatorLabelPosition, SeparatorVariant } from "./Separator.types.js";

afterEach(() => {
  cleanup();
});

describe("Separator", () => {
  it("supports horizontal and vertical orientations, all variants, thickness, dimensions, inset, and styling precedence", () => {
    const variants: SeparatorVariant[] = [
      "solid",
      "dashed",
      "dotted",
      "double",
      "gradient"
    ];
    const ref = createRef<HTMLDivElement>();

    const { rerender } = render(
      <Separator
        ref={ref}
        orientation="horizontal"
        variant="dashed"
        thickness="2px"
        borderColor="#7c3aed"
        length="80%"
        spacing="16px 0"
        inset
        style={{ borderTopColor: "#9333ea" }}
      />
    );

    const el = ref.current!;
    expect(el).toBeInstanceOf(HTMLDivElement);
    expect(el.getAttribute("aria-hidden")).toBe("true");
    expect(el.getAttribute("role")).toBeNull();
    expect(el.getAttribute("data-orientation")).toBe("horizontal");
    expect(el.getAttribute("data-inset")).toBe("true");
    expect(el.style.borderTopStyle).toBe("dashed");
    expect(el.style.borderTopWidth).toBe("2px");
    expect(el.style.borderTopColor).toBe("rgb(147, 51, 234)");
    expect(el.style.width).toBe("80%");
    expect(el.style.margin).toBe("16px 0px");

    for (const v of variants) {
      rerender(<Separator orientation="vertical" variant={v} length={40} data-testid="v-sep" />);
      const vEl = screen.getByTestId("v-sep");
      expect(vEl.getAttribute("data-orientation")).toBe("vertical");
      expect(vEl.getAttribute("data-variant")).toBe(v);
      expect(vEl.style.height).toBe("40px");
    }
  });

  it("supports labels, icons, labelPosition, and semantic role='separator' when decorative=false", () => {
    const positions: SeparatorLabelPosition[] = ["start", "center", "end"];

    const { rerender } = render(
      <Separator
        decorative={false}
        label="OR"
        icon={<span data-testid="sep-icon">*</span>}
        labelPosition="center"
        labelGap={16}
      />
    );

    const sep = screen.getByRole("separator");
    expect(sep.getAttribute("aria-orientation")).toBe("horizontal");
    expect(sep.getAttribute("aria-hidden")).toBeNull();
    expect(sep.style.gap).toBe("16px");
    expect(screen.getByText("OR")).toBeTruthy();
    expect(screen.getByTestId("sep-icon")).toBeTruthy();

    for (const pos of positions) {
      rerender(<Separator decorative={false} label="Section" labelPosition={pos} />);
      expect(screen.getByRole("separator")).toBeTruthy();
    }

    rerender(<Separator decorative={false} orientation="vertical" />);
    expect(screen.getByRole("separator").getAttribute("aria-orientation")).toBe("vertical");
  });

  it("works in StrictMode and SSR", () => {
    render(
      <StrictMode>
        <div className="flex items-center gap-4">
          <span>Left</span>
          <Separator orientation="vertical" decorative={false} />
          <span>Right</span>
        </div>
      </StrictMode>
    );
    expect(screen.getByRole("separator").getAttribute("aria-orientation")).toBe("vertical");

    const html = renderToString(
      <Separator decorative={false} label="SSR Divider" variant="dotted" />
    );
    expect(html).toContain('role="separator"');
    expect(html).toContain("SSR Divider");
  });
});
