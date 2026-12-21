import { createRef, StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Textarea } from "./Textarea.js";
import type { TextareaResize, TextareaSize } from "./Textarea.types.js";

afterEach(() => {
  cleanup();
});

describe("Textarea", () => {
  it("renders label, placeholder, helperText, required indicator, and defaults (rows=3, resize-y, md)", () => {
    render(
      <Textarea
        label="Bio"
        placeholder="Tell us about yourself"
        helperText="Keep it concise"
        required
      />
    );

    const textarea = screen.getByLabelText(/^Bio/) as HTMLTextAreaElement;
    expect(textarea.tagName).toBe("TEXTAREA");
    expect(textarea.rows).toBe(3);
    expect(textarea.required).toBe(true);
    expect(textarea.placeholder).toBe("Tell us about yourself");
    expect(textarea.className).toContain("resize-y");
    expect(textarea.className).toContain("px-dewix-md");
    expect(textarea.className).toContain("border-border");
    expect(screen.getByText("*")).toBeTruthy();
    expect(screen.getByText("Keep it concise")).toBeTruthy();
  });

  it("supports controlled and uncontrolled usage and updates showCount", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    function ControlledTextarea() {
      const [val, setVal] = useState("Hi");
      return (
        <Textarea
          label="Controlled"
          value={val}
          maxLength={20}
          showCount
          onChange={(e) => {
            onChange(e.target.value);
            setVal(e.target.value);
          }}
        />
      );
    }

    render(
      <div>
        <ControlledTextarea />
        <Textarea
          label="Uncontrolled"
          defaultValue="Start"
          showCount
          minLength={2}
        />
      </div>
    );

    const controlled = screen.getByLabelText("Controlled") as HTMLTextAreaElement;
    const uncontrolled = screen.getByLabelText(
      "Uncontrolled"
    ) as HTMLTextAreaElement;

    expect(screen.getByText("2 / 20")).toBeTruthy();
    expect(screen.getByText("5")).toBeTruthy();
    expect(uncontrolled.minLength).toBe(2);

    await user.type(controlled, "!");
    expect(controlled.value).toBe("Hi!");
    expect(onChange).toHaveBeenLastCalledWith("Hi!");
    expect(screen.getByText("3 / 20")).toBeTruthy();

    await user.type(uncontrolled, "ed");
    expect(uncontrolled.value).toBe("Started");
    expect(screen.getByText("7")).toBeTruthy();
  });

  it("renders error message with aria-invalid, aria-describedby, role='alert', and red border", () => {
    render(
      <div>
        <Textarea
          label="Notes"
          helperText="Optional notes"
          error="Notes are too short"
          aria-describedby="notes-extra"
        />
        <span id="notes-extra">Extra context</span>
      </div>
    );

    const textarea = screen.getByLabelText("Notes");
    const alert = screen.getByRole("alert");

    expect(alert.textContent).toBe("Notes are too short");
    expect(screen.queryByText("Optional notes")).toBeNull();
    expect(textarea.getAttribute("aria-invalid")).toBe("true");
    expect(textarea.getAttribute("aria-describedby")).toContain("notes-extra");
    expect(textarea.getAttribute("aria-describedby")).toContain(alert.id);
    expect(textarea.className).toContain("border-danger");
    expect(textarea.className).toContain("focus-visible:ring-danger");
  });

  it("supports all sizes, resize modes, disabled, readOnly, fullWidth, ref forwarding, SSR, and StrictMode", () => {
    const sizes: TextareaSize[] = ["sm", "md", "lg"];
    const resizes: TextareaResize[] = ["none", "vertical", "horizontal", "both"];

    for (const size of sizes) {
      const { unmount } = render(<Textarea label={`Size ${size}`} size={size} />);
      expect(screen.getByLabelText(`Size ${size}`)).toBeTruthy();
      unmount();
    }

    for (const resize of resizes) {
      const { unmount } = render(
        <Textarea label={`Resize ${resize}`} resize={resize} />
      );
      const el = screen.getByLabelText(`Resize ${resize}`);
      expect(el.className).toContain(
        resize === "none"
          ? "resize-none"
          : resize === "vertical"
            ? "resize-y"
            : resize === "horizontal"
              ? "resize-x"
              : "resize"
      );
      unmount();
    }

    const ssrHtml = renderToString(
      <Textarea label="SSR Textarea" defaultValue="Hello" rows={4} />
    );
    expect(ssrHtml).toContain("SSR Textarea");
    expect(ssrHtml).toContain("Hello");

    const ref = createRef<HTMLTextAreaElement>();
    render(
      <StrictMode>
        <Textarea
          ref={ref}
          label="Full Width"
          fullWidth
          readOnly
          defaultValue="Readonly text"
        />
        <Textarea label="Disabled" disabled />
      </StrictMode>
    );

    expect(ref.current).toBeInstanceOf(HTMLTextAreaElement);
    expect(ref.current?.readOnly).toBe(true);
    expect(ref.current?.parentElement?.className).toContain("w-full");

    const disabled = screen.getByLabelText("Disabled") as HTMLTextAreaElement;
    expect(disabled.disabled).toBe(true);
  });

  it("applies direct styling props with consumer style precedence", () => {
    render(
      <Textarea
        label="Styled Textarea"
        background="#f8fafc"
        borderColor="#94a3b8"
        radius="12px"
        style={{ background: "#f1f5f9" }}
      />
    );
    const textarea = screen.getByLabelText("Styled Textarea");
    expect(textarea.style.background).toBe("rgb(241, 245, 249)");
    expect(textarea.style.borderColor).toBe("rgb(148, 163, 184)");
    expect(textarea.style.borderRadius).toBe("12px");
  });
});
