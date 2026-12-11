import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Rating } from "./index.js";

afterEach(() => {
  cleanup();
});

describe("Rating", () => {
  it("supports uncontrolled click selection, hover preview, and allowClear", () => {
    const onChange = vi.fn();
    const onHoverChange = vi.fn();
    const { container } = render(
      <Rating
        label="Satisfaction"
        allowClear
        showValue
        showCount
        count={42}
        onChange={onChange}
        onHoverChange={onHoverChange}
      />
    );

    const buttons = container.querySelectorAll("button");
    expect(buttons).toHaveLength(5);

    fireEvent.mouseMove(buttons[2]!);
    expect(onHoverChange).toHaveBeenLastCalledWith(3);

    const slider = screen.getByRole("slider", { name: "Satisfaction" });
    fireEvent.mouseLeave(slider);
    expect(onHoverChange).toHaveBeenLastCalledWith(null);

    fireEvent.click(buttons[3]!);
    expect(onChange).toHaveBeenLastCalledWith(4);
    expect(screen.getByText("4")).toBeTruthy();
    expect(screen.getByText("(42)")).toBeTruthy();

    // Clicking same value again clears to 0 when allowClear is true
    fireEvent.click(buttons[3]!);
    expect(onChange).toHaveBeenLastCalledWith(0);
  });

  it("supports controlled usage and half/quarter fractional precision", () => {
    function Controlled() {
      const [val, setVal] = useState(2.5);
      return (
        <Rating
          label="Half"
          precision="half"
          value={val}
          onChange={setVal}
        />
      );
    }

    const { container } = render(<Controlled />);
    const slider = screen.getByRole("slider", { name: "Half" });
    expect(slider.getAttribute("aria-valuenow")).toBe("2.5");

    const buttons = container.querySelectorAll("button");
    vi.spyOn(buttons[3]!, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 40,
      height: 40,
      right: 40,
      bottom: 40,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    // Click left half of 4th star -> 3.5
    fireEvent.click(buttons[3]!, { clientX: 10 });
    expect(slider.getAttribute("aria-valuenow")).toBe("3.5");
  });

  it("supports keyboard navigation (Arrow keys, Home, End) and value clamping", () => {
    const onChange = vi.fn();
    render(
      <Rating
        label="Score"
        defaultValue={10}
        max={5}
        precision="quarter"
        allowClear
        onChange={onChange}
      />
    );

    const slider = screen.getByRole("slider", { name: "Score" });
    // Clamped to max (5)
    expect(slider.getAttribute("aria-valuenow")).toBe("5");

    fireEvent.keyDown(slider, { key: "ArrowLeft" });
    expect(onChange).toHaveBeenLastCalledWith(4.75);

    fireEvent.keyDown(slider, { key: "Home" });
    expect(onChange).toHaveBeenLastCalledWith(0);

    fireEvent.keyDown(slider, { key: "End" });
    expect(onChange).toHaveBeenLastCalledWith(5);
  });

  it("supports readOnly and disabled modes without firing onChange", () => {
    const onChange = vi.fn();
    const { container } = render(
      <Rating label="ReadOnly" defaultValue={3.5} readOnly onChange={onChange} />
    );

    expect(screen.getByRole("img", { name: "ReadOnly" })).toBeTruthy();
    const buttons = container.querySelectorAll("button");
    fireEvent.click(buttons[0]!);
    expect(onChange).not.toHaveBeenCalled();

    cleanup();
    render(<Rating label="Disabled" defaultValue={2} disabled onChange={onChange} />);
    const disabledSlider = screen.getByRole("slider", { name: "Disabled" });
    expect(disabledSlider.getAttribute("aria-disabled")).toBe("true");
    fireEvent.keyDown(disabledSlider, { key: "ArrowRight" });
    expect(onChange).not.toHaveBeenCalled();
  });

  it("supports numeric variant, custom renderIcon, styling precedence, StrictMode, and SSR", () => {
    const { container } = render(
      <StrictMode>
        <Rating
          label="Numeric"
          variant="numeric"
          max={4}
          defaultValue={3}
          padding="8px"
          style={{ padding: "12px" }}
        />
      </StrictMode>
    );

    expect(screen.getByText("4")).toBeTruthy();
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.padding).toBe("12px");

    cleanup();
    render(
      <Rating
        label="Custom"
        defaultValue={2}
        renderIcon={({ index }) => <span data-testid={`custom-${index}`}>★</span>}
      />
    );
    expect(screen.getAllByTestId("custom-0").length).toBeGreaterThanOrEqual(1);

    const html = renderToString(<Rating label="SSR Rating" defaultValue={4} />);
    expect(html).toContain("SSR Rating");
    expect(html).toContain('aria-valuenow="4"');
  });
});
