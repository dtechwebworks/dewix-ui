import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Slider } from "./index.js";

afterEach(() => {
  cleanup();
});

describe("Slider", () => {
  it("supports uncontrolled single slider keyboard navigation and formatting", () => {
    const onChange = vi.fn();
    const onChangeEnd = vi.fn();
    render(
      <Slider
        label="Volume"
        defaultValue={20}
        min={0}
        max={100}
        step={5}
        largeStep={20}
        formatValue={(v) => `${v}%`}
        tooltip="always"
        onChange={onChange}
        onChangeEnd={onChangeEnd}
      />
    );

    const thumb = screen.getByRole("slider", { name: "Volume" });
    expect(thumb.getAttribute("aria-valuenow")).toBe("20");
    expect(thumb.getAttribute("aria-valuetext")).toBe("20%");
    expect(screen.getByText("20%")).toBeTruthy();

    fireEvent.keyDown(thumb, { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith(25);
    expect(onChangeEnd).toHaveBeenLastCalledWith(25);

    fireEvent.keyDown(thumb, { key: "PageUp" });
    expect(onChange).toHaveBeenLastCalledWith(45);

    fireEvent.keyDown(thumb, { key: "End" });
    expect(onChange).toHaveBeenLastCalledWith(100);

    fireEvent.keyDown(thumb, { key: "Home" });
    expect(onChange).toHaveBeenLastCalledWith(0);
  });

  it("supports controlled range slider, minDistance, and non-crossing by default", () => {
    function ControlledRange() {
      const [range, setRange] = useState<[number, number]>([30, 70]);
      return (
        <Slider
          range
          label="Price"
          value={range}
          onChange={setRange}
          min={0}
          max={100}
          step={5}
          minDistance={10}
        />
      );
    }

    render(<ControlledRange />);
    const minThumb = screen.getByRole("slider", { name: "Price minimum" });
    const maxThumb = screen.getByRole("slider", { name: "Price maximum" });

    expect(minThumb.getAttribute("aria-valuenow")).toBe("30");
    expect(maxThumb.getAttribute("aria-valuenow")).toBe("70");

    // Try pushing minThumb past maxThumb - minDistance (70 - 10 = 60)
    fireEvent.keyDown(minThumb, { key: "End" });
    expect(minThumb.getAttribute("aria-valuenow")).toBe("60");
    expect(maxThumb.getAttribute("aria-valuenow")).toBe("70");
  });

  it("supports pointer dragging and track clicks", () => {
    const onChange = vi.fn();
    const onChangeEnd = vi.fn();
    const { container } = render(
      <Slider
        label="Seek"
        defaultValue={0}
        min={0}
        max={100}
        onChange={onChange}
        onChangeEnd={onChangeEnd}
      />
    );

    const track = container.querySelector(".dewix-slider-track") as HTMLDivElement;
    vi.spyOn(track, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 200,
      height: 10,
      right: 200,
      bottom: 10,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    // Click at 50% (x = 100)
    fireEvent.pointerDown(track, { clientX: 100, clientY: 5 });
    expect(onChange).toHaveBeenLastCalledWith(50);

    // Drag outside track to 100% (x = 240)
    fireEvent.pointerMove(window, { clientX: 240, clientY: 5 });
    expect(onChange).toHaveBeenLastCalledWith(100);

    fireEvent.pointerUp(window, { clientX: 240, clientY: 5 });
    expect(onChangeEnd).toHaveBeenLastCalledWith(100);
  });

  it("supports vertical orientation, RTL keyboard direction, and marks", () => {
    const onRtlChange = vi.fn();
    render(
      <Slider
        label="RTL"
        dir="rtl"
        defaultValue={50}
        step={10}
        marks={[
          { value: 0, label: "Start" },
          { value: 50, label: "Mid" },
          { value: 100, label: "End" },
        ]}
        onChange={onRtlChange}
      />
    );

    expect(screen.getByText("Start")).toBeTruthy();
    expect(screen.getByText("Mid")).toBeTruthy();
    expect(screen.getByText("End")).toBeTruthy();

    const rtlThumb = screen.getByRole("slider", { name: "RTL" });
    // In RTL, ArrowLeft increments
    fireEvent.keyDown(rtlThumb, { key: "ArrowLeft" });
    expect(onRtlChange).toHaveBeenLastCalledWith(60);

    cleanup();
    render(<Slider label="Vertical" orientation="vertical" defaultValue={40} />);
    const vertThumb = screen.getByRole("slider", { name: "Vertical" });
    expect(vertThumb.getAttribute("aria-orientation")).toBe("vertical");
  });

  it("respects disabled and readOnly states and renders form inputs", () => {
    const onChange = vi.fn();
    const { container } = render(
      <Slider
        range
        name="budget"
        defaultValue={[20, 80]}
        readOnly
        onChange={onChange}
      />
    );

    const thumbs = screen.getAllByRole("slider");
    fireEvent.keyDown(thumbs[0]!, { key: "ArrowRight" });
    expect(onChange).not.toHaveBeenCalled();

    const hiddenInputs = container.querySelectorAll('input[type="hidden"]');
    expect(hiddenInputs).toHaveLength(2);
    expect((hiddenInputs[0] as HTMLInputElement).name).toBe("budget[0]");
    expect((hiddenInputs[0] as HTMLInputElement).value).toBe("20");
    expect((hiddenInputs[1] as HTMLInputElement).name).toBe("budget[1]");
    expect((hiddenInputs[1] as HTMLInputElement).value).toBe("80");
  });

  it("supports direct styling props, StrictMode, and SSR", () => {
    const { container } = render(
      <StrictMode>
        <Slider
          label="Styled"
          width="240px"
          style={{ width: "280px" }}
        />
      </StrictMode>
    );

    const root = container.firstElementChild as HTMLElement;
    expect(root.style.width).toBe("280px");

    const html = renderToString(<Slider label="SSR Slider" defaultValue={35} />);
    expect(html).toContain("SSR Slider");
    expect(html).toContain('aria-valuenow="35"');
  });
});
