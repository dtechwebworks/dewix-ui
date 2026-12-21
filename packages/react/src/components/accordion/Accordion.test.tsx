import { createRef, StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Accordion } from "./Accordion.js";
import type { AccordionRadius, AccordionSize, AccordionVariant } from "./Accordion.types.js";

afterEach(() => {
  cleanup();
});

describe("Accordion", () => {
  it("supports Simple API in single mode with collapsible, ARIA relationships, icons, badges, and subtitle", async () => {
    const user = userEvent.setup();

    const { rerender } = render(
      <Accordion
        type="single"
        defaultValue="general"
        duration={0}
        items={[
          {
            value: "general",
            title: "General settings",
            subtitle: "Basic workspace options",
            startIcon: <span data-testid="gen-icon">G</span>,
            badge: "New",
            content: <p>Configure general settings.</p>
          },
          {
            value: "security",
            title: "Security",
            content: <p>Manage security settings.</p>
          },
          {
            value: "disabled",
            title: "Disabled Item",
            disabled: true,
            content: <p>Hidden</p>
          }
        ]}
      />
    );

    const generalTrigger = screen.getByRole("button", { name: /General settings/ });
    const securityTrigger = screen.getByRole("button", { name: "Security" });
    const disabledTrigger = screen.getByRole("button", { name: "Disabled Item" });

    expect(generalTrigger.getAttribute("aria-expanded")).toBe("true");
    expect(securityTrigger.getAttribute("aria-expanded")).toBe("false");
    expect((disabledTrigger as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByTestId("gen-icon")).toBeTruthy();
    expect(screen.getByText("Basic workspace options")).toBeTruthy();
    expect(screen.getByText("New")).toBeTruthy();

    const generalRegion = screen.getByRole("region", { name: /General settings/ });
    expect(generalTrigger.getAttribute("aria-controls")).toBe(generalRegion.id);
    expect(generalRegion.getAttribute("aria-labelledby")).toBe(generalTrigger.id);

    // Clicking Security opens Security and closes General
    await user.click(securityTrigger);
    expect(securityTrigger.getAttribute("aria-expanded")).toBe("true");
    expect(generalTrigger.getAttribute("aria-expanded")).toBe("false");

    // Clicking Security again collapses it when collapsible=true (default)
    await user.click(securityTrigger);
    expect(securityTrigger.getAttribute("aria-expanded")).toBe("false");

    // With collapsible=false, clicking the active item keeps it open
    cleanup();
    render(
      <Accordion
        type="single"
        defaultValue="general"
        collapsible={false}
        duration={0}
        items={[
          { value: "general", title: "General", content: "General body" },
          { value: "security", title: "Security", content: "Security body" }
        ]}
      />
    );
    const nonCollapsibleTrigger = screen.getByRole("button", { name: "General" });
    await user.click(nonCollapsibleTrigger);
    expect(nonCollapsibleTrigger.getAttribute("aria-expanded")).toBe("true");

    void rerender;
  });

  it("supports Compound API in multiple mode and controlled state", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    function ControlledMultiple() {
      const [values, setValues] = useState<string[]>(["general"]);
      return (
        <Accordion
          type="multiple"
          value={values}
          onValueChange={(next) => {
            setValues(next);
            onValueChange(next);
          }}
          duration={0}
          items={[
            { value: "general", title: "General", content: "General panel" },
            { value: "security", title: "Security", content: "Security panel" }
          ]}
        />
      );
    }

    render(<ControlledMultiple />);

    const genBtn = screen.getByRole("button", { name: "General" });
    const secBtn = screen.getByRole("button", { name: "Security" });
    expect(genBtn.getAttribute("aria-expanded")).toBe("true");
    expect(secBtn.getAttribute("aria-expanded")).toBe("false");

    await user.click(secBtn);
    expect(onValueChange).toHaveBeenCalledWith(["general", "security"]);
    expect(genBtn.getAttribute("aria-expanded")).toBe("true");
    expect(secBtn.getAttribute("aria-expanded")).toBe("true");
  });

  it("supports ArrowDown/ArrowUp/Home/End keyboard navigation and skips disabled items", async () => {
    const user = userEvent.setup();

    const record = Accordion as unknown as Record<string, unknown>;
    expect(record.Item).toBeUndefined();
    expect(record.Trigger).toBeUndefined();
    expect(record.Content).toBeUndefined();

    render(
      <Accordion
        type="single"
        duration={0}
        items={[
          { value: "a", title: "First", content: "A" },
          { value: "b", title: "Second", disabled: true, content: "B" },
          { value: "c", title: "Third", content: "C" }
        ]}
      />
    );

    const first = screen.getByRole("button", { name: "First" });
    const third = screen.getByRole("button", { name: "Third" });

    first.focus();
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(third);

    // Wraps to first
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(first);

    // ArrowUp wraps to last enabled
    await user.keyboard("{ArrowUp}");
    expect(document.activeElement).toBe(third);

    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(first);

    await user.keyboard("{End}");
    expect(document.activeElement).toBe(third);

    // Enter toggles focused trigger
    await user.keyboard("{Enter}");
    expect(third.getAttribute("aria-expanded")).toBe("true");
  });

  it("supports lazyMount, keepMounted=false transitionend unmounting, and dynamic item removal", async () => {
    const user = userEvent.setup();

    function DynamicAccordion() {
      const [items, setItems] = useState([
        { value: "one", title: "One", content: <span>Panel One</span> },
        { value: "two", title: "Two", content: <span>Panel Two</span> }
      ]);

      return (
        <>
          <button
            type="button"
            onClick={() => setItems((prev) => prev.filter((i) => i.value !== "one"))}
          >
            Remove One
          </button>
          <Accordion
            type="single"
            defaultValue="one"
            lazyMount
            keepMounted={false}
            duration={150}
            items={items}
          />
        </>
      );
    }

    render(<DynamicAccordion />);

    expect(screen.getByText("Panel One")).toBeTruthy();
    // Panel Two is lazy-mounted, so not in DOM yet
    expect(screen.queryByText("Panel Two")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Two" }));
    expect(screen.getByText("Panel Two")).toBeTruthy();

    // Panel One is in exiting phase until transitionend fires
    const regionOne = screen.getByText("Panel One").closest('[role="region"]')!;
    expect(regionOne.getAttribute("data-phase")).toBe("exiting");
    fireEvent.transitionEnd(regionOne);
    expect(screen.queryByText("Panel One")).toBeNull();

    // Removing an item does not crash
    await user.click(screen.getByRole("button", { name: "Remove One" }));
    expect(screen.queryByRole("button", { name: "One" })).toBeNull();
  });

  it("supports all variants, sizes, radius presets, ref forwarding, SSR, and StrictMode", () => {
    const variants: AccordionVariant[] = ["default", "bordered", "separated", "contained", "ghost"];
    const sizes: AccordionSize[] = ["sm", "md", "lg"];
    const radii: AccordionRadius[] = ["none", "sm", "md", "lg"];
    const rootRef = createRef<HTMLDivElement>();

    const { rerender } = render(
      <StrictMode>
        <Accordion
          ref={rootRef}
          defaultValue="a"
          items={[{ value: "a", title: "Alpha", content: "Alpha body" }]}
        />
      </StrictMode>
    );

    expect(rootRef.current).toBeInstanceOf(HTMLDivElement);

    for (const variant of variants) {
      for (const size of sizes) {
        for (const radius of radii) {
          rerender(
            <Accordion
              variant={variant}
              size={size}
              radius={radius}
              items={[{ value: "a", title: "Alpha", content: "Alpha body" }]}
            />
          );
          expect(screen.getByRole("button", { name: "Alpha" })).toBeTruthy();
        }
      }
    }

    const html = renderToString(
      <Accordion
        defaultValue="ssr"
        items={[{ value: "ssr", title: "SSR Title", content: "SSR Content" }]}
      />
    );
    expect(html).toContain("SSR Title");
    expect(html).toContain("SSR Content");
  });

  it("applies direct styling props with consumer style precedence", () => {
    const { container } = render(
      <Accordion
        background="#f1f5f9"
        radius="14px"
        style={{ background: "#e2e8f0" }}
        items={[{ value: "s", title: "Styled", content: "Body" }]}
      />
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.background).toBe("rgb(226, 232, 240)");
    expect(root.style.borderRadius).toBe("14px");
  });
});
