import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OTPInput } from "./index.js";

afterEach(() => {
  cleanup();
});

describe("OTPInput", () => {
  it("supports uncontrolled typing, focus advancement, Backspace, and onComplete", () => {
    const onChange = vi.fn();
    const onComplete = vi.fn();
    render(
      <OTPInput
        length={4}
        label="Verification code"
        onChange={onChange}
        onComplete={onComplete}
      />
    );

    const inputs = [
      screen.getByLabelText("Digit 1 of 4") as HTMLInputElement,
      screen.getByLabelText("Digit 2 of 4") as HTMLInputElement,
      screen.getByLabelText("Digit 3 of 4") as HTMLInputElement,
      screen.getByLabelText("Digit 4 of 4") as HTMLInputElement,
    ];

    inputs[0]!.focus();
    fireEvent.change(inputs[0]!, { target: { value: "1" } });
    expect(document.activeElement).toBe(inputs[1]);

    // Invalid letter ignored in number mode
    fireEvent.change(inputs[1]!, { target: { value: "a" } });
    expect(inputs[1]!.value).toBe("");

    fireEvent.change(inputs[1]!, { target: { value: "2" } });
    fireEvent.change(inputs[2]!, { target: { value: "3" } });
    fireEvent.change(inputs[3]!, { target: { value: "4" } });

    expect(onChange).toHaveBeenLastCalledWith("1234");
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith("1234");

    // Backspace clears current cell; second Backspace moves back and clears previous
    fireEvent.keyDown(inputs[3]!, { key: "Backspace" });
    expect(inputs[3]!.value).toBe("");
    fireEvent.keyDown(inputs[3]!, { key: "Backspace" });
    expect(document.activeElement).toBe(inputs[2]);
    expect(inputs[2]!.value).toBe("");
  });

  it("supports arrow-key navigation and paste distribution", () => {
    const onComplete = vi.fn();
    render(<OTPInput length={6} onComplete={onComplete} />);

    const first = screen.getByLabelText("Digit 1 of 6") as HTMLInputElement;
    const second = screen.getByLabelText("Digit 2 of 6") as HTMLInputElement;
    const last = screen.getByLabelText("Digit 6 of 6") as HTMLInputElement;

    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(document.activeElement).toBe(second);

    fireEvent.keyDown(second, { key: "End" });
    expect(document.activeElement).toBe(last);

    fireEvent.keyDown(last, { key: "Home" });
    expect(document.activeElement).toBe(first);

    // Paste with dashes/spaces -> extracts digits and completes
    fireEvent.paste(first, {
      clipboardData: { getData: () => "12-34-56" },
    });
    expect(onComplete).toHaveBeenCalledWith("123456");
  });

  it("supports controlled usage, alphanumeric mode, and masked inputs", () => {
    function Controlled() {
      const [val, setVal] = useState("A1");
      return (
        <OTPInput
          length={4}
          type="alphanumeric"
          mask
          value={val}
          onChange={setVal}
        />
      );
    }

    render(<Controlled />);
    const d1 = screen.getByLabelText("Digit 1 of 4") as HTMLInputElement;
    const d3 = screen.getByLabelText("Digit 3 of 4") as HTMLInputElement;
    expect(d1.type).toBe("password");
    expect(d1.value).toBe("A");

    fireEvent.change(d3, { target: { value: "Z" } });
    expect(d3.value).toBe("Z");
  });

  it("respects disabled/readOnly, accessibility attributes, styling props, StrictMode, and SSR", () => {
    const onChange = vi.fn();
    const { container } = render(
      <StrictMode>
        <OTPInput
          length={4}
          readOnly
          error="Invalid code"
          width="48px"
          style={{ marginTop: "12px" }}
          onChange={onChange}
        />
      </StrictMode>
    );

    expect(screen.getByRole("group", { name: "One-time password" })).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toBe("Invalid code");

    const d1 = screen.getByLabelText("Digit 1 of 4") as HTMLInputElement;
    expect(d1.getAttribute("aria-invalid")).toBe("true");
    expect(d1.style.width).toBe("48px");
    fireEvent.change(d1, { target: { value: "9" } });
    expect(onChange).not.toHaveBeenCalled();

    const root = container.firstElementChild as HTMLElement;
    expect(root.style.marginTop).toBe("12px");

    const html = renderToString(<OTPInput length={4} label="SSR OTP" />);
    expect(html).toContain("SSR OTP");
  });
});
