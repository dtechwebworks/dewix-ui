import { createRef, StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RadioGroup } from "./RadioGroup.js";

afterEach(() => {
  cleanup();
});

describe("RadioGroup", () => {
  it("renders fieldset/legend, controlled/uncontrolled options, orientation, disabled options, error, and keyboard navigation", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    function ControlledGroup() {
      const [plan, setPlan] = useState("monthly");
      return (
        <RadioGroup
          label="Choose a plan"
          description="Billing cadence"
          helperText="Switch anytime"
          orientation="horizontal"
          required
          value={plan}
          onChange={(val) => {
            onChange(val);
            setPlan(val);
          }}
          options={[
            { label: "Monthly", value: "monthly", description: "Billed monthly" },
            { label: "Yearly", value: "yearly" },
            { label: "Lifetime", value: "lifetime", disabled: true }
          ]}
        />
      );
    }

    const groupRef = createRef<HTMLFieldSetElement>();
    render(
      <div>
        <ControlledGroup />
        <RadioGroup
          ref={groupRef}
          label="Environment"
          defaultValue="staging"
          error="Select production before deploying"
          options={[
            { label: "Staging", value: "staging" },
            { label: "Production", value: "prod" }
          ]}
        />
        <RadioGroup
          label="Disabled Group"
          disabled
          options={[{ label: "Only", value: "only" }]}
        />
      </div>
    );

    const monthly = screen.getByRole("radio", {
      name: /Monthly/
    }) as HTMLInputElement;
    const yearly = screen.getByRole("radio", {
      name: "Yearly"
    }) as HTMLInputElement;
    const lifetime = screen.getByRole("radio", {
      name: "Lifetime"
    }) as HTMLInputElement;

    expect(monthly.checked).toBe(true);
    expect(monthly.required).toBe(true);
    expect(lifetime.disabled).toBe(true);
    expect(screen.getByText("Billing cadence")).toBeTruthy();
    expect(screen.getByText("Switch anytime")).toBeTruthy();

    await user.click(yearly);
    expect(onChange).toHaveBeenCalledWith("yearly");
    expect(yearly.checked).toBe(true);

    yearly.focus();
    await user.keyboard("{ArrowLeft}");
    expect(monthly.checked).toBe(true);

    expect(groupRef.current).toBeInstanceOf(HTMLFieldSetElement);
    expect(groupRef.current?.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByRole("alert").textContent).toBe(
      "Select production before deploying"
    );

    const disabledGroupRadio = screen.getByRole("radio", {
      name: "Only"
    }) as HTMLInputElement;
    expect(disabledGroupRadio.disabled).toBe(true);
  });

  it("supports SSR and React StrictMode", () => {
    const ssrHtml = renderToString(
      <RadioGroup
        label="SSR Group"
        defaultValue="a"
        options={[{ label: "Option A", value: "a" }]}
      />
    );
    expect(ssrHtml).toContain("SSR Group");

    render(
      <StrictMode>
        <RadioGroup
          label="Strict Group"
          defaultValue="a"
          options={[{ label: "Option A", value: "a" }]}
        />
      </StrictMode>
    );
    expect(screen.getByRole("radio", { name: "Option A" })).toBeTruthy();
  });

  it("applies direct styling props with consumer style precedence", () => {
    render(
      <RadioGroup
        label="Styled Group"
        background="#f8fafc"
        padding="12px"
        style={{ background: "#f1f5f9" }}
        options={[{ label: "A", value: "a" }]}
      />
    );
    const fieldset = screen.getByRole("group", { name: "Styled Group" });
    expect(fieldset.style.background).toBe("rgb(241, 245, 249)");
    expect(fieldset.style.padding).toBe("12px");
  });
});
