import { createRef, StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Choice } from "./Choice.js";

afterEach(() => {
  cleanup();
});

describe("Choice", () => {
  it("supports checkbox controlled/uncontrolled, indeterminate DOM property, required, disabled, label/description, and error/helperText", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    function ControlledCheckbox() {
      const [checked, setChecked] = useState(false);
      return (
        <Choice
          type="checkbox"
          label="Accept terms"
          description="Required to create an account"
          helperText="You can change this later"
          checked={checked}
          required
          onChange={(next) => {
            onChange(next);
            setChecked(next);
          }}
        />
      );
    }

    const checkboxRef = createRef<HTMLInputElement>();
    const { rerender } = render(
      <div>
        <ControlledCheckbox />
        <Choice
          ref={checkboxRef}
          type="checkbox"
          label="Select all"
          defaultChecked
          indeterminate
          error="Please resolve selection"
        />
        <Choice type="checkbox" label="Disabled box" disabled />
      </div>
    );

    const terms = screen.getByRole("checkbox", {
      name: /^Accept terms/
    }) as HTMLInputElement;
    expect(terms.checked).toBe(false);
    expect(terms.required).toBe(true);
    expect(terms.getAttribute("aria-describedby")).toBeTruthy();
    expect(screen.getByText("Required to create an account")).toBeTruthy();
    expect(screen.getByText("You can change this later")).toBeTruthy();

    await user.click(terms);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(terms.checked).toBe(true);

    const selectAll = screen.getByRole("checkbox", {
      name: "Select all"
    }) as HTMLInputElement;
    expect(checkboxRef.current).toBe(selectAll);
    expect(selectAll.checked).toBe(true);
    expect(selectAll.indeterminate).toBe(true);
    expect(selectAll.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByRole("alert").textContent).toBe(
      "Please resolve selection"
    );

    rerender(
      <div>
        <ControlledCheckbox />
        <Choice
          ref={checkboxRef}
          type="checkbox"
          label="Select all"
          defaultChecked
          indeterminate={false}
        />
        <Choice type="checkbox" label="Disabled box" disabled />
      </div>
    );
    expect(selectAll.indeterminate).toBe(false);
  });

  it("supports radio controlled/uncontrolled, native name/value selection, required, and disabled", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    function ControlledRadios() {
      const [plan, setPlan] = useState("monthly");
      return (
        <div>
          <Choice
            type="radio"
            label="Monthly"
            name="billing"
            value="monthly"
            checked={plan === "monthly"}
            onChange={(checked) => {
              onChange("monthly", checked);
              if (checked) setPlan("monthly");
            }}
          />
          <Choice
            type="radio"
            label="Yearly"
            name="billing"
            value="yearly"
            checked={plan === "yearly"}
            onChange={(checked) => {
              onChange("yearly", checked);
              if (checked) setPlan("yearly");
            }}
          />
        </div>
      );
    }

    const radioRef = createRef<HTMLInputElement>();
    render(
      <div>
        <ControlledRadios />
        <Choice
          ref={radioRef}
          type="radio"
          label="Uncontrolled Radio"
          name="extra"
          value="opt1"
          defaultChecked
          required
        />
        <Choice
          type="radio"
          label="Disabled Radio"
          name="extra"
          value="opt2"
          disabled
        />
      </div>
    );

    const monthly = screen.getByRole("radio", { name: "Monthly" }) as HTMLInputElement;
    const yearly = screen.getByRole("radio", { name: "Yearly" }) as HTMLInputElement;
    expect(monthly.checked).toBe(true);
    expect(yearly.checked).toBe(false);
    expect(monthly.name).toBe("billing");
    expect(monthly.value).toBe("monthly");

    await user.click(yearly);
    expect(onChange).toHaveBeenCalledWith("yearly", true);
    expect(yearly.checked).toBe(true);
    expect(monthly.checked).toBe(false);

    expect(radioRef.current).toBeInstanceOf(HTMLInputElement);
    expect(radioRef.current?.checked).toBe(true);
    expect(radioRef.current?.required).toBe(true);

    const disabledRadio = screen.getByRole("radio", {
      name: "Disabled Radio"
    }) as HTMLInputElement;
    expect(disabledRadio.disabled).toBe(true);
  });

  it("supports SSR, StrictMode, and rejects switch or radio-group on Choice at compile time", () => {
    const ssrHtml = renderToString(
      <div>
        <Choice type="checkbox" label="SSR Checkbox" defaultChecked />
        <Choice type="radio" label="SSR Radio" name="ssr" value="a" />
      </div>
    );
    expect(ssrHtml).toContain("SSR Checkbox");
    expect(ssrHtml).toContain("SSR Radio");

    render(
      <StrictMode>
        <Choice type="checkbox" label="Strict Check" defaultChecked />
      </StrictMode>
    );
    expect(screen.getByRole("checkbox", { name: "Strict Check" })).toBeTruthy();

    // Compile-time discriminated union checks:
    // @ts-expect-error indeterminate is only valid on checkbox
    const badRadio = <Choice type="radio" label="Bad" indeterminate />;
    // @ts-expect-error switch is a standalone component, not a Choice type
    const badSwitch = <Choice type="switch" label="Bad" />;
    // @ts-expect-error radio-group is a standalone component, not a Choice type
    const badGroup = <Choice type="radio-group" label="Bad" />;
    expect([badRadio, badSwitch, badGroup]).toHaveLength(3);
  });

  it("applies direct styling props with consumer style precedence", () => {
    const { container } = render(
      <Choice
        type="checkbox"
        label="Styled Choice"
        background="#f1f5f9"
        radius="10px"
        style={{ background: "#e2e8f0" }}
      />
    );
    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper.style.background).toBe("rgb(226, 232, 240)");
    expect(wrapper.style.borderRadius).toBe("10px");
  });
});
