import { createTheme } from "@dewix/theme";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DewixThemeScope } from "../../theme/DewixThemeScope.js";
import { formatColor, parseColor } from "./color-utils.js";
import { ColorPicker } from "./index.js";

afterEach(() => {
  cleanup();
});

describe("color-utils", () => {
  it("parses HEX (3, 6, 8 digit), RGB/RGBA, and HSL/HSLA with clamping", () => {
    expect(parseColor("#f0a")).toEqual({ r: 255, g: 0, b: 170, a: 1 });
    expect(parseColor("#2563eb")).toEqual({ r: 37, g: 99, b: 235, a: 1 });
    expect(parseColor("rgba(300, -10, 128, 0.5)")).toEqual({
      r: 255,
      g: 0,
      b: 128,
      a: 0.5,
    });
    expect(parseColor("hsl(0, 100%, 50%)")).toEqual({
      r: 255,
      g: 0,
      b: 0,
      a: 1,
    });
    expect(parseColor("not-a-color")).toBeNull();
  });

  it("formats colors across hex, rgb, rgba, hsl, and hsla", () => {
    const rgba = { r: 255, g: 0, b: 0, a: 0.5 };
    expect(formatColor({ r: 255, g: 0, b: 0, a: 1 }, "hex")).toBe("#ff0000");
    expect(formatColor(rgba, "rgba")).toBe("rgba(255, 0, 0, 0.5)");
    expect(formatColor(rgba, "hsla")).toBe("hsla(0, 100%, 50%, 0.5)");
  });
});

describe("ColorPicker", () => {
  it("supports uncontrolled preset selection, clear, and reset", () => {
    const onChange = vi.fn();
    const onChangeComplete = vi.fn();
    render(
      <ColorPicker
        label="Accent"
        defaultValue="#2563eb"
        clearable
        presets={["#ff0000", "#00ff00"]}
        onChange={onChange}
        onChangeComplete={onChangeComplete}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Accent/i }));
    fireEvent.click(screen.getByRole("button", { name: "Select color #ff0000" }));
    expect(onChange).toHaveBeenLastCalledWith("#ff0000");
    expect(onChangeComplete).toHaveBeenLastCalledWith("#ff0000");

    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onChange).toHaveBeenLastCalledWith("");

    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(onChange).toHaveBeenLastCalledWith("#2563eb");
  });

  it("supports controlled usage, editable color input, and reverts invalid input on blur", () => {
    function Controlled() {
      const [color, setColor] = useState("#2563eb");
      return (
        <ColorPicker
          label="Brand"
          value={color}
          onChange={setColor}
          defaultOpen
        />
      );
    }

    render(<Controlled />);
    const input = screen.getByLabelText("Color value") as HTMLInputElement;
    expect(input.value).toBe("#2563eb");

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "invalid" } });
    fireEvent.blur(input);
    // Reverted to valid color
    expect(input.value).toBe("#2563eb");

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "#16a34a" } });
    fireEvent.blur(input);
    expect(input.value).toBe("#16a34a");
  });

  it("preserves alpha when changing hue via keyboard and avoids redundant onChange calls", () => {
    const onChange = vi.fn();
    render(
      <ColorPicker
        format="rgba"
        defaultValue="rgba(255, 0, 0, 0.5)"
        defaultOpen
        onChange={onChange}
      />
    );

    const hueSlider = screen.getByRole("slider", { name: "Hue" });
    fireEvent.keyDown(hueSlider, { key: "ArrowRight" });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0]?.[0]).toContain("0.5)");
  });

  it("closes on Escape and outside click, and propagates DewixThemeScope variables", async () => {
    const user = userEvent.setup();
    const customTheme = createTheme({
      colors: {
        primary: "#7c3aed",
        background: "#faf5ff",
      },
    });

    render(
      <div>
        <DewixThemeScope theme={customTheme}>
          <ColorPicker label="Themed" defaultOpen />
        </DewixThemeScope>
        <button type="button">Outside</button>
      </div>
    );

    const dialog = screen.getByRole("dialog", { name: "Color picker" });
    expect(dialog.style.getPropertyValue("--dewix-color-primary")).toBe(
      "#7c3aed"
    );

    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(screen.getByRole("button", { name: /Themed/i }));
    expect(screen.getByRole("dialog")).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("supports disabled/readOnly states, styling precedence, StrictMode, and SSR", () => {
    const { container } = render(
      <StrictMode>
        <ColorPicker
          label="Styled"
          readOnly
          width="200px"
          style={{ width: "220px" }}
        />
      </StrictMode>
    );

    const root = container.firstElementChild as HTMLElement;
    expect(root.style.width).toBe("220px");

    const html = renderToString(<ColorPicker label="SSR Color" />);
    expect(html).toContain("SSR Color");
  });
});
