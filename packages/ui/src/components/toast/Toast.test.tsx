import { StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createTheme, darkTheme } from "@dewix/theme";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DewixThemeScope } from "../../theme/DewixThemeScope.js";
import { Toast } from "./Toast.js";
import { ToastProvider } from "./ToastProvider.js";
import { useToast } from "./useToast.js";
import type { ToastPosition } from "./Toast.types.js";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("Toast", () => {
  it("throws a clear error when useToast is called outside ToastProvider", () => {
    function Orphan() {
      useToast();
      return null;
    }

    expect(() => render(<Orphan />)).toThrow(
      "useToast must be used within a <ToastProvider>"
    );
  });

  it("supports all variants, accessibility roles, actions, individual dismiss, and dismissAll", async () => {
    const user = userEvent.setup();
    const onUndo = vi.fn();

    function Demo() {
      const toast = useToast();
      return (
        <div>
          <button type="button" onClick={() => toast.success("Saved!", { description: "All good" })}>
            Success
          </button>
          <button type="button" onClick={() => toast.error("Failed!")}>
            Error
          </button>
          <button type="button" onClick={() => toast.warning("Careful!")}>
            Warning
          </button>
          <button type="button" onClick={() => toast.info("Heads up")}>
            Info
          </button>
          <button type="button" onClick={() => toast.loading("Working...")}>
            Loading
          </button>
          <button
            type="button"
            onClick={() =>
              toast.show({
                title: "Archived",
                action: { label: "Undo", onClick: onUndo }
              })
            }
          >
            ActionToast
          </button>
          <button type="button" onClick={() => toast.dismissAll()}>
            DismissAll
          </button>
        </div>
      );
    }

    render(
      <ToastProvider maxVisible={10} animation="none" animationDuration={0}>
        <Demo />
      </ToastProvider>
    );

    await user.click(screen.getByRole("button", { name: "Success" }));
    const statusToast = screen.getByRole("status");
    expect(statusToast.textContent).toContain("Saved!");
    expect(statusToast.textContent).toContain("All good");

    await user.click(screen.getByRole("button", { name: "Error" }));
    const alertToast = screen.getByRole("alert");
    expect(alertToast.textContent).toContain("Failed!");

    await user.click(screen.getByRole("button", { name: "Warning" }));
    await user.click(screen.getByRole("button", { name: "Info" }));
    await user.click(screen.getByRole("button", { name: "Loading" }));
    expect(screen.getAllByRole("status")).toHaveLength(4);

    // Action button fires callback and dismisses that toast
    await user.click(screen.getByRole("button", { name: "ActionToast" }));
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(onUndo).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Archived")).toBeNull();

    // dismissAll removes remaining toasts
    await user.click(screen.getByRole("button", { name: "DismissAll" }));
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("supports maxVisible queueing, all six positions, and DewixThemeScope portal propagation", async () => {
    const user = userEvent.setup();
    const positions: ToastPosition[] = [
      "top-left",
      "top-center",
      "top-right",
      "bottom-left",
      "bottom-center",
      "bottom-right"
    ];

    function QueueDemo() {
      const toast = useToast();
      return (
        <button
          type="button"
          onClick={() => {
            toast.info("Toast 1");
            toast.info("Toast 2");
            toast.info("Toast 3");
          }}
        >
          Spawn 3
        </button>
      );
    }

    render(
      <DewixThemeScope theme={darkTheme}>
        <ToastProvider
          position="top-left"
          maxVisible={2}
          animation="none"
          animationDuration={0}
        >
          <QueueDemo />
        </ToastProvider>
      </DewixThemeScope>
    );

    await user.click(screen.getByRole("button", { name: "Spawn 3" }));

    const viewport = document.querySelector('[data-toast-viewport="true"]') as HTMLElement;
    expect(viewport.getAttribute("data-position")).toBe("top-left");
    expect(viewport.getAttribute("data-queued-count")).toBe("1");
    expect(viewport.style.getPropertyValue("--dewix-color-background")).toBe(
      darkTheme.colors.background
    );
    expect(screen.getByText("Toast 1")).toBeTruthy();
    expect(screen.getByText("Toast 2")).toBeTruthy();
    expect(screen.queryByText("Toast 3")).toBeNull();

    // Dismissing Toast 1 promotes Toast 3 from the queue
    const dismissButtons = screen.getAllByRole("button", { name: "Dismiss notification" });
    await user.click(dismissButtons[0]!);
    expect(screen.queryByText("Toast 1")).toBeNull();
    expect(screen.getByText("Toast 3")).toBeTruthy();

    // Verify all 6 positions render cleanly
    for (const pos of positions) {
      cleanup();
      render(
        <ToastProvider position={pos} animation="none" animationDuration={0}>
          <QueueDemo />
        </ToastProvider>
      );
      await user.click(screen.getByRole("button", { name: "Spawn 3" }));
      const vp = document.querySelector('[data-toast-viewport="true"]');
      expect(vp?.getAttribute("data-position")).toBe(pos);
    }
  });

  it("supports auto-dismiss, persistent duration=0, and pause/resume on hover and focus", () => {
    vi.useFakeTimers();

    function TimerDemo() {
      const toast = useToast();
      return (
        <>
          <button type="button" onClick={() => toast.info("Auto Toast", { duration: 1000 })}>
            Auto
          </button>
          <button type="button" onClick={() => toast.info("Persistent Toast", { duration: 0 })}>
            Persistent
          </button>
        </>
      );
    }

    render(
      <ToastProvider animation="none" animationDuration={0}>
        <TimerDemo />
      </ToastProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Auto" }));
    fireEvent.click(screen.getByRole("button", { name: "Persistent" }));

    const autoToast = screen.getByText("Auto Toast").closest('[role="status"]')!;

    // Advance 600ms, then hover to pause
    act(() => {
      vi.advanceTimersByTime(600);
    });
    fireEvent.mouseEnter(autoToast);

    // Advance another 1000ms while hovered — should still be open
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText("Auto Toast")).toBeTruthy();

    // Mouse leave resumes remaining ~400ms
    fireEvent.mouseLeave(autoToast);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.queryByText("Auto Toast")).toBeNull();
    expect(screen.getByText("Persistent Toast")).toBeTruthy();
  });

  it("supports toast.promise() for both resolved and rejected promises without duplicate toasts", async () => {
    let resolvePromise!: (val: string) => void;
    let rejectPromise!: (err: Error) => void;
    let promiseRef!: Promise<string>;

    function PromiseDemo() {
      const toast = useToast();
      return (
        <>
          <button
            type="button"
            onClick={() => {
              const p = new Promise<string>((resolve) => {
                resolvePromise = resolve;
              });
              promiseRef = toast.promise(p, {
                loading: "Saving...",
                success: (data) => `Saved ${data}`,
                error: "Failed"
              });
            }}
          >
            Run Success
          </button>
          <button
            type="button"
            onClick={() => {
              const p = new Promise<string>((_resolve, reject) => {
                rejectPromise = reject;
              });
              toast
                .promise(p, {
                  loading: "Deleting...",
                  success: "Deleted",
                  error: (err) => `Error: ${(err as Error).message}`
                })
                .catch(() => {});
            }}
          >
            Run Error
          </button>
        </>
      );
    }

    render(
      <ToastProvider animation="none" animationDuration={0}>
        <PromiseDemo />
      </ToastProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Run Success" }));
    expect(screen.getByText("Saving...")).toBeTruthy();
    expect(screen.getAllByRole("status")).toHaveLength(1);

    await act(async () => {
      resolvePromise("Report.pdf");
      await promiseRef;
    });

    expect(screen.getByText("Saved Report.pdf")).toBeTruthy();
    expect(screen.queryByText("Saving...")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Run Error" }));
    expect(screen.getByText("Deleting...")).toBeTruthy();

    await act(async () => {
      rejectPromise(new Error("Forbidden"));
    });

    expect(screen.getByRole("alert").textContent).toContain("Error: Forbidden");
  });

  it("supports declarative controlled Toast, StrictMode, and SSR", () => {
    function ControlledDeclarative() {
      const [open, setOpen] = useState(true);
      return (
        <StrictMode>
          <Toast
            open={open}
            onOpenChange={setOpen}
            variant="success"
            title="Declarative"
            description="Controlled toast"
            animation="none"
            animationDuration={0}
          />
        </StrictMode>
      );
    }

    render(<ControlledDeclarative />);
    expect(screen.getByText("Declarative")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Dismiss notification" }));
    expect(screen.queryByText("Declarative")).toBeNull();

    const html = renderToString(
      <ToastProvider>
        <Toast variant="info" title="SSR Toast" description="Server rendered" />
      </ToastProvider>
    );
    expect(html).toContain("SSR Toast");
  });

  it("supports provider theme, individual toast theme override, declarative Toast theme, simultaneous providers, and theme precedence", async () => {
    const user = userEvent.setup();
    const purpleTheme = createTheme({
      name: "purple",
      colors: {
        primary: "#7c3aed",
        background: "#ffffff",
        surface: "#f5f3ff",
        text: "#2e1065",
        border: "#ddd6fe"
      }
    });
    const amberTheme = createTheme({
      name: "amber",
      colors: {
        primary: "#d97706",
        background: "#fffbeb",
        text: "#78350f"
      }
    });

    // 1. Declarative Toast with custom theme without ToastProvider
    render(
      <Toast
        variant="success"
        title="Standalone Custom"
        theme={purpleTheme}
        animation="none"
        animationDuration={0}
      />
    );
    const standalone = screen.getByText("Standalone Custom").closest('[role="status"]') as HTMLElement;
    expect(standalone.getAttribute("data-dewix-theme")).toBe("purple");
    expect(standalone.style.getPropertyValue("--dewix-color-primary")).toBe("#7c3aed");

    cleanup();

    // 2. Two simultaneous providers with different themes + individual toast override
    function ProviderButtons({ label }: { label: string }) {
      const toast = useToast();
      return (
        <div>
          <button type="button" onClick={() => toast.info(`${label} Default`)}>
            Spawn {label}
          </button>
          <button
            type="button"
            onClick={() => toast.success(`${label} Override`, { theme: amberTheme })}
          >
            Override {label}
          </button>
        </div>
      );
    }

    render(
      <>
        <ToastProvider theme={purpleTheme} animation="none" animationDuration={0}>
          <ProviderButtons label="P1" />
        </ToastProvider>
        <DewixThemeScope theme={darkTheme}>
          <ToastProvider animation="none" animationDuration={0}>
            <ProviderButtons label="P2" />
          </ToastProvider>
        </DewixThemeScope>
      </>
    );

    await user.click(screen.getByRole("button", { name: "Spawn P1" }));
    await user.click(screen.getByRole("button", { name: "Override P1" }));
    await user.click(screen.getByRole("button", { name: "Spawn P2" }));

    const p1Default = screen.getByText("P1 Default").closest('[role="status"]') as HTMLElement;
    const p1Override = screen.getByText("P1 Override").closest('[role="status"]') as HTMLElement;
    const p2Inherited = screen.getByText("P2 Default").closest('[role="status"]') as HTMLElement;

    // P1 viewport has purpleTheme; P1 Default inherits it; P1 Override overrides it without affecting sibling
    expect(p1Default.parentElement?.style.getPropertyValue("--dewix-color-primary")).toBe("#7c3aed");
    expect(p1Override.style.getPropertyValue("--dewix-color-primary")).toBe("#d97706");
    expect(p1Default.style.getPropertyValue("--dewix-color-primary")).toBe("");

    // P2 inherits darkTheme from DewixThemeScope into its portal viewport
    expect(p2Inherited.parentElement?.style.getPropertyValue("--dewix-color-background")).toBe(
      darkTheme.colors.background
    );
  });
});
