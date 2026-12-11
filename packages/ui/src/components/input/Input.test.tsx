import { createRef, StrictMode, useState, type CSSProperties } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { darkTheme, lightTheme } from "@dewix/theme";
import { afterEach, describe, expect, it, vi } from "vitest";
import { themeToCssVariables } from "../../styles/css-variables.js";
import { Input } from "./Input.js";
import type { InputSize, InputType } from "./Input.types.js";

afterEach(() => {
  cleanup();
});

describe("Input", () => {
  it("renders label, placeholder, helperText, required indicator, sizes, and types", () => {
    const sizes: InputSize[] = ["sm", "md", "lg"];
    const types: InputType[] = [
      "text",
      "email",
      "password",
      "number",
      "tel",
      "search",
      "url"
    ];

    for (const size of sizes) {
      const { unmount } = render(
        <Input label={`Size ${size}`} size={size} placeholder={size} />
      );
      expect(screen.getByLabelText(`Size ${size}`)).toBeTruthy();
      unmount();
    }

    for (const type of types) {
      const { unmount } = render(
        <Input label={`Type ${type}`} type={type} />
      );
      const el = screen.getByLabelText(`Type ${type}`) as HTMLInputElement;
      expect(el.type).toBe(type);
      unmount();
    }

    render(
      <Input
        label="Email"
        placeholder="you@example.com"
        helperText="We never share your email."
        required
        fullWidth
      />
    );
    const input = screen.getByLabelText(/^Email/);
    expect(input.getAttribute("placeholder")).toBe("you@example.com");
    expect(input.getAttribute("aria-describedby")).toBeTruthy();
    expect(screen.getByText("*")).toBeTruthy();
    expect(screen.getByText("We never share your email.")).toBeTruthy();
  });

  it("supports controlled and uncontrolled usage and preserves onChange/onBlur", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onBlur = vi.fn();

    function Controlled() {
      const [val, setVal] = useState("hello");
      return (
        <Input
          label="Controlled"
          value={val}
          onChange={(e) => {
            onChange(e.target.value);
            setVal(e.target.value);
          }}
          onBlur={onBlur}
        />
      );
    }

    render(
      <div>
        <Controlled />
        <Input label="Uncontrolled" defaultValue="initial" />
      </div>
    );

    const controlled = screen.getByLabelText("Controlled") as HTMLInputElement;
    const uncontrolled = screen.getByLabelText("Uncontrolled") as HTMLInputElement;

    expect(controlled.value).toBe("hello");
    expect(uncontrolled.value).toBe("initial");
    expect(controlled.id).not.toBe(uncontrolled.id);

    await user.type(controlled, "!");
    expect(controlled.value).toBe("hello!");
    expect(onChange).toHaveBeenLastCalledWith("hello!");

    fireEvent.blur(controlled);
    expect(onBlur).toHaveBeenCalledTimes(1);

    await user.clear(uncontrolled);
    await user.type(uncontrolled, "updated");
    expect(uncontrolled.value).toBe("updated");
  });

  it("validates required, pattern (including global/sticky RegExp), minLength, maxLength, and custom validate with blur/change timing", async () => {
    const user = userEvent.setup();
    const onValidationChange = vi.fn();

    render(
      <Input
        label="Email"
        type="email"
        helperText="Enter your work email"
        onValidationChange={onValidationChange}
        validation={{
          required: "Email is required",
          pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/g,
          message: "Please enter a valid email address",
          minLength: { value: 6, message: "Too short" },
          maxLength: { value: 30, message: "Too long" },
          validate: (val) =>
            !val.endsWith("@blocked.test") || "Domain is blocked"
        }}
      />
    );

    const input = screen.getByLabelText(/^Email/);

    // No error before blur; helper text is shown
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByText("Enter your work email")).toBeTruthy();
    expect(input.className).toContain("border-border");

    // Blur empty -> required error, red border, helper replaced, aria-invalid="true"
    fireEvent.blur(input);
    expect(screen.getByRole("alert").textContent).toBe("Email is required");
    expect(screen.queryByText("Enter your work email")).toBeNull();
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.className).toContain("border-danger");
    expect(input.className).toContain("focus-visible:ring-danger");
    expect(onValidationChange).toHaveBeenCalledTimes(1);
    expect(onValidationChange).toHaveBeenLastCalledWith("Email is required");

    // Typing after touched revalidates on change -> minLength
    await user.type(input, "a@b");
    expect(screen.getByRole("alert").textContent).toBe("Too short");

    // Pattern error (global RegExp must not fail intermittently due to lastIndex)
    await user.clear(input);
    await user.type(input, "not-an-email");
    expect(screen.getByRole("alert").textContent).toBe(
      "Please enter a valid email address"
    );

    // Custom validate error
    await user.clear(input);
    await user.type(input, "a@blocked.test");
    expect(screen.getByRole("alert").textContent).toBe("Domain is blocked");

    // Valid value -> restores normal border and helper text
    await user.clear(input);
    await user.type(input, "user@example.com");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByText("Enter your work email")).toBeTruthy();
    expect(input.getAttribute("aria-invalid")).toBeNull();
    expect(input.className).toContain("border-border");
    expect(onValidationChange).toHaveBeenLastCalledWith(undefined);

    // Calling blur again when error stays undefined must NOT trigger redundant onValidationChange
    const countBeforeRepeatBlur = onValidationChange.mock.calls.length;
    fireEvent.blur(input);
    expect(onValidationChange).toHaveBeenCalledTimes(countBeforeRepeatBlur);
  });

  it("validates numeric min/max and does not treat empty optional values as zero", async () => {
    const user = userEvent.setup();
    render(
      <Input
        label="Age"
        type="number"
        validation={{
          min: { value: 18, message: "Must be 18+" },
          max: { value: 99, message: "Must be under 100" }
        }}
      />
    );

    const input = screen.getByLabelText("Age");
    fireEvent.blur(input);
    // Optional empty input must remain valid (not treated as 0 < 18)
    expect(screen.queryByRole("alert")).toBeNull();

    await user.type(input, "12");
    expect(screen.getByRole("alert").textContent).toBe("Must be 18+");

    await user.clear(input);
    await user.type(input, "120");
    expect(screen.getByRole("alert").textContent).toBe("Must be under 100");

    await user.clear(input);
    await user.type(input, "25");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("prioritizes external error and recalculates internal validation when external error is cleared", () => {
    function Wrapper({ externalError }: { externalError?: string }) {
      return (
        <Input
          label="Username"
          error={externalError}
          validation={{ required: "Username is required" }}
        />
      );
    }

    const { rerender } = render(<Wrapper externalError="Already taken" />);
    const input = screen.getByLabelText(/^Username/);

    expect(screen.getByRole("alert").textContent).toBe("Already taken");
    expect(input.getAttribute("aria-invalid")).toBe("true");

    // Touch while empty, then clear external error -> falls back to internal required error
    fireEvent.blur(input);
    rerender(<Wrapper externalError={undefined} />);
    expect(screen.getByRole("alert").textContent).toBe("Username is required");
  });

  it("preserves consumer aria-describedby, forwards ref, and supports disabled, readOnly, SSR, StrictMode, and themes", () => {
    const ref = createRef<HTMLInputElement>();

    const ssrHtml = renderToString(
      <Input label="SSR Field" defaultValue="abc" helperText="Hint" />
    );
    expect(ssrHtml).toContain("SSR Field");
    expect(ssrHtml).toContain("Hint");

    render(
      <StrictMode>
        <div style={themeToCssVariables(darkTheme) as CSSProperties}>
          <Input
            ref={ref}
            label="API Key"
            aria-describedby="custom-desc"
            helperText="Copyable key"
            readOnly
            defaultValue="secret-key"
          />
          <span id="custom-desc">Custom description</span>
          <Input
            label="Locked"
            disabled
            style={themeToCssVariables(lightTheme) as CSSProperties}
          />
        </div>
      </StrictMode>
    );

    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    expect(ref.current?.readOnly).toBe(true);
    expect(ref.current?.getAttribute("aria-describedby")).toContain(
      "custom-desc"
    );
    expect(ref.current?.getAttribute("aria-describedby")).toContain(
      `${ref.current?.id}-helper`
    );

    const locked = screen.getByLabelText("Locked") as HTMLInputElement;
    expect(locked.disabled).toBe(true);
  });
});
