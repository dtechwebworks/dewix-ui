import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NumberInput } from "./index.js";

afterEach(() => {
  cleanup();
});

describe("NumberInput", () => {
  it("supports uncontrolled increment/decrement and avoids floating-point drift", () => {
    const onChange = vi.fn();
    render(
      <NumberInput
        label="Decimal"
        defaultValue={0.1}
        step={0.2}
        onChange={onChange}
      />
    );

    const spinbutton = screen.getByRole("spinbutton", { name: "Decimal" }) as HTMLInputElement;
    expect(spinbutton.value).toBe("0.1");

    fireEvent.pointerDown(screen.getByRole("button", { name: "Increment" }));
    fireEvent.pointerUp(screen.getByRole("button", { name: "Increment" }));

    expect(onChange).toHaveBeenLastCalledWith(0.3);
    expect(spinbutton.value).toBe("0.3");
  });

  it("disables buttons at min/max bounds and supports wrap mode", () => {
    const onChange = vi.fn();
    render(
      <NumberInput
        label="Bounded"
        defaultValue={0}
        min={0}
        max={2}
        onChange={onChange}
      />
    );

    const dec = screen.getByRole("button", { name: "Decrement" }) as HTMLButtonElement;
    const inc = screen.getByRole("button", { name: "Increment" }) as HTMLButtonElement;
    expect(dec.disabled).toBe(true);
    expect(inc.disabled).toBe(false);

    fireEvent.pointerDown(inc);
    fireEvent.pointerUp(inc);
    fireEvent.pointerDown(inc);
    fireEvent.pointerUp(inc);
    expect(onChange).toHaveBeenLastCalledWith(2);
    expect(inc.disabled).toBe(true);

    cleanup();
    const onWrap = vi.fn();
    render(
      <NumberInput
        label="Wrapped"
        defaultValue={0}
        min={0}
        max={5}
        wrap
        onChange={onWrap}
      />
    );
    fireEvent.pointerDown(screen.getByRole("button", { name: "Decrement" }));
    fireEvent.pointerUp(screen.getByRole("button", { name: "Decrement" }));
    expect(onWrap).toHaveBeenLastCalledWith(5);
  });

  it("preserves partial typing, clamps on blur, and formats precision & thousand separators", () => {
    const onChange = vi.fn();
    render(
      <NumberInput
        label="Amount"
        min={-100}
        max={5000}
        precision={2}
        thousandSeparator
        onChange={onChange}
      />
    );

    const input = screen.getByRole("spinbutton", { name: "Amount" }) as HTMLInputElement;
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "-" } });
    expect(input.value).toBe("-");

    fireEvent.change(input, { target: { value: "1234.5" } });
    expect(onChange).toHaveBeenLastCalledWith(1234.5);

    fireEvent.blur(input);
    expect(input.value).toBe("1,234.50");

    // Out-of-range input clamps on blur
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "9999" } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith(5000);
    expect(input.value).toBe("5,000.00");
  });

  it("supports controlled usage and keyboard navigation (ArrowUp/Down, PageUp/Down, Home/End, Escape)", () => {
    function Controlled() {
      const [val, setVal] = useState<number | null>(10);
      return (
        <NumberInput
          label="Quantity"
          value={val}
          onChange={setVal}
          min={0}
          max={100}
          step={2}
          largeStep={10}
        />
      );
    }

    render(<Controlled />);
    const input = screen.getByRole("spinbutton", { name: "Quantity" }) as HTMLInputElement;
    fireEvent.focus(input);

    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(input.getAttribute("aria-valuenow")).toBe("12");

    fireEvent.keyDown(input, { key: "PageUp" });
    expect(input.getAttribute("aria-valuenow")).toBe("22");

    fireEvent.keyDown(input, { key: "End" });
    expect(input.getAttribute("aria-valuenow")).toBe("100");

    fireEvent.keyDown(input, { key: "Home" });
    expect(input.getAttribute("aria-valuenow")).toBe("0");

    // Escape restores value from before focus (10)
    fireEvent.keyDown(input, { key: "Escape" });
    expect(input.getAttribute("aria-valuenow")).toBe("10");
  });

  it("supports prefix, suffix, unit, error state, direct styling props, StrictMode, and SSR", () => {
    const { container } = render(
      <StrictMode>
        <NumberInput
          label="Price"
          prefix="$"
          unit="USD"
          controlsPlacement="sides"
          error="Required"
          width="260px"
          style={{ width: "280px" }}
        />
      </StrictMode>
    );

    expect(screen.getByText("$")).toBeTruthy();
    expect(screen.getByText("USD")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toBe("Required");

    const root = container.firstElementChild as HTMLElement;
    expect(root.style.width).toBe("280px");

    const html = renderToString(<NumberInput label="SSR Num" defaultValue={42} />);
    expect(html).toContain("SSR Num");
    expect(html).toContain("42");
  });
});
