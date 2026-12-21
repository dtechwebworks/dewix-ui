import { createRef, StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Stepper } from "./Stepper.js";
import type {
  StepperRef,
  StepperSize,
  StepperVariant
} from "./Stepper.types.js";

afterEach(() => {
  cleanup();
});

describe("Stepper", () => {
  it("supports data-driven API, imperative nextStep/previousStep, onComplete, and linear vs non-linear navigation", async () => {
    const user = userEvent.setup();
    const onStepChange = vi.fn();
    const onComplete = vi.fn();
    const stepperRef = createRef<StepperRef>();

    const { rerender } = render(
      <Stepper
        ref={stepperRef}
        defaultActiveStep={0}
        onStepChange={onStepChange}
        onComplete={onComplete}
        linear
        steps={[
          { label: "Account", description: "Create account", content: "Account Form" },
          { label: "Profile", optional: true, content: "Profile Form" },
          { label: "Disabled", disabled: true, content: "Skipped" },
          { label: "Complete", content: "Done" }
        ]}
      />
    );

    expect(screen.getByRole("navigation", { name: "Progress steps" })).toBeTruthy();
    expect(screen.getByText("Account Form")).toBeTruthy();
    expect(screen.queryByText("Profile Form")).toBeNull();
    expect(screen.getByText("Optional")).toBeTruthy();

    const accountBtn = screen.getByRole("button", { name: /Account/ });
    const profileBtn = screen.getByRole("button", { name: /Profile/ });
    const disabledBtn = screen.getByRole("button", { name: /Disabled/ }) as HTMLButtonElement;
    const completeBtn = screen.getByRole("button", { name: /Complete/ });

    expect(accountBtn.getAttribute("aria-current")).toBe("step");
    expect(disabledBtn.disabled).toBe(true);

    // Linear mode prevents skipping ahead to Complete (index 3) from step 0
    await user.click(completeBtn);
    expect(onStepChange).not.toHaveBeenCalled();

    // Imperative nextStep advances to Profile (index 1)
    act(() => {
      stepperRef.current?.nextStep();
    });
    expect(onStepChange).toHaveBeenCalledWith(1);
    expect(screen.getByText("Profile Form")).toBeTruthy();
    expect(profileBtn.getAttribute("aria-current")).toBe("step");

    // Imperative nextStep skips disabled step (index 2) and lands on Complete (index 3)
    act(() => {
      stepperRef.current?.nextStep();
    });
    expect(onStepChange).toHaveBeenCalledWith(3);
    expect(screen.getByText("Done")).toBeTruthy();

    // Calling nextStep on final step invokes onComplete
    act(() => {
      stepperRef.current?.nextStep();
    });
    expect(onComplete).toHaveBeenCalledTimes(1);

    // Imperative previousStep skips disabled step back to Profile (index 1)
    act(() => {
      stepperRef.current?.previousStep();
    });
    expect(onStepChange).toHaveBeenCalledWith(1);

    // Non-linear mode allows clicking any enabled step directly
    rerender(
      <Stepper
        linear={false}
        defaultActiveStep={0}
        onStepChange={onStepChange}
        steps={[
          { label: "Step 1" },
          { label: "Step 2" },
          { label: "Step 3" }
        ]}
      />
    );
    await user.click(screen.getByRole("button", { name: /Step 3/ }));
    expect(screen.getByRole("button", { name: /Step 3/ }).getAttribute("aria-current")).toBe("step");
  });

  it("supports Compound API, error states, allowClickCompleted=false, and dynamic step removal", async () => {
    const user = userEvent.setup();

    function DynamicCompound() {
      const [active, setActive] = useState(1);
      const [showThird, setShowThird] = useState(true);

      return (
        <>
          <button type="button" onClick={() => setShowThird(false)}>
            Remove Third
          </button>
          <Stepper
            activeStep={active}
            onStepChange={setActive}
            allowClickCompleted={false}
            orientation="vertical"
            steps={[
              { label: "Step One", content: "One content" },
              {
                label: "Step Two",
                status: "error",
                errorMessage: "Validation failed",
                content: "Two content"
              },
              ...(showThird
                ? [{ label: "Step Three", content: "Three content" }]
                : [])
            ]}
          />
        </>
      );
    }

    render(<DynamicCompound />);

    expect(screen.getByRole("alert").textContent).toBe("Validation failed");
    expect(screen.getByText("Two content")).toBeTruthy();

    // allowClickCompleted=false blocks clicking Step One (index 0 < active 1)
    await user.click(screen.getByRole("button", { name: /Step One/ }));
    expect(screen.getByText("Two content")).toBeTruthy();

    // Move to Step Three, then remove Step Three -> clamps safely to Step Two
    await user.click(screen.getByRole("button", { name: /Step Three/ }));
    expect(screen.getByText("Three content")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Remove Third" }));
    expect(screen.getByText("Two content")).toBeTruthy();
  });

  it("supports keyboard navigation, all variants and sizes, styling precedence, StrictMode, and SSR", async () => {
    const user = userEvent.setup();
    const variants: StepperVariant[] = ["default", "numbered", "dots", "pills", "compact"];
    const sizes: StepperSize[] = ["sm", "md", "lg"];

    const { rerender } = render(
      <StrictMode>
        <Stepper
          defaultActiveStep={0}
          background="#f8fafc"
          padding="12px"
          radius="12px"
          style={{ background: "#f1f5f9" }}
          steps={[
            { label: "First" },
            { label: "Middle", disabled: true },
            { label: "Last" }
          ]}
        />
      </StrictMode>
    );

    const root = document.querySelector("[data-orientation]") as HTMLElement;
    expect(root.style.background).toBe("rgb(241, 245, 249)");
    expect(root.style.padding).toBe("12px");
    expect(root.style.borderRadius).toBe("12px");

    const first = screen.getByRole("button", { name: /First/ });
    const last = screen.getByRole("button", { name: /Last/ });

    first.focus();
    await user.keyboard("{ArrowRight}");
    // Skips disabled Middle
    expect(document.activeElement).toBe(last);

    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(first);

    await user.keyboard("{End}");
    expect(document.activeElement).toBe(last);

    for (const v of variants) {
      for (const s of sizes) {
        rerender(
          <Stepper
            variant={v}
            size={s}
            steps={[{ label: "A" }, { label: "B" }]}
          />
        );
        const r = document.querySelector("[data-variant]") as HTMLElement;
        expect(r.getAttribute("data-variant")).toBe(v);
        expect(r.getAttribute("data-size")).toBe(s);
      }
    }

    const html = renderToString(
      <Stepper
        activeStep={1}
        steps={[{ label: "SSR 1" }, { label: "SSR 2", content: "SSR Content" }]}
      />
    );
    expect(html).toContain('aria-current="step"');
    expect(html).toContain("SSR Content");
  });
});
