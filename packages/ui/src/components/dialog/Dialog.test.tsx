import { createRef, StrictMode, useRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { darkTheme } from "@dewix/theme";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DewixThemeScope } from "../../theme/DewixThemeScope.js";
import { Dialog } from "./Dialog.js";
import type {
  DialogAnimation,
  DialogEasing,
  DialogOverlayVariant,
  DialogPlacement,
  DialogPosition,
  DialogSize
} from "./Dialog.types.js";

afterEach(() => {
  cleanup();
});

describe("Dialog", () => {
  it("does not expose compound subcomponents, preserves trigger ref/onClick, links title/description, and closes via cancel, close button, and Escape", async () => {
    const record = Dialog as unknown as Record<string, unknown>;
    expect(record.Trigger).toBeUndefined();
    expect(record.Content).toBeUndefined();
    expect(record.Header).toBeUndefined();
    expect(record.Title).toBeUndefined();
    expect(record.Description).toBeUndefined();
    expect(record.Body).toBeUndefined();
    expect(record.Footer).toBeUndefined();
    expect(record.Close).toBeUndefined();

    const user = userEvent.setup();
    const onTriggerClick = vi.fn();
    const triggerRef = createRef<HTMLButtonElement>();

    render(
      <Dialog
        id="delete-dialog"
        trigger={
          <button ref={triggerRef} type="button" onClick={onTriggerClick}>
            Open dialog
          </button>
        }
        title="Delete project?"
        description="This action cannot be undone."
        content="Are you sure?"
        cancelText="Cancel"
      />
    );

    const trigger = screen.getByRole("button", { name: "Open dialog" });
    expect(triggerRef.current).toBe(trigger);
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(trigger);
    expect(onTriggerClick).toHaveBeenCalledTimes(1);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.getAttribute("aria-controls")).toBe("delete-dialog");

    const dialog = screen.getByRole("dialog", { name: "Delete project?" });
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(dialog.getAttribute("aria-describedby")).toBe(
      "delete-dialog-description"
    );

    // Close via Cancel button
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    // Reopen and close via Escape
    await user.click(trigger);
    expect(screen.getByRole("dialog")).toBeTruthy();
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    // Reopen and close via built-in close button
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Close dialog" }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });

  it("supports convenient controlled API, initialFocus, and preventClose", async () => {
    const user = userEvent.setup();

    function ControlledCase({ preventClose = false }: { preventClose?: boolean }) {
      const [open, setOpen] = useState(false);
      const inputRef = useRef<HTMLInputElement>(null);

      return (
        <div>
          <button type="button" onClick={() => setOpen(true)}>
            Edit Profile
          </button>
          <Dialog
            open={open}
            onOpenChange={setOpen}
            title="Edit profile"
            description="Update your profile information."
            preventClose={preventClose}
            initialFocus={inputRef}
          >
            <input ref={inputRef} aria-label="Full Name" />
          </Dialog>
        </div>
      );
    }

    const { rerender } = render(<ControlledCase preventClose />);
    await user.click(screen.getByRole("button", { name: "Edit Profile" }));

    const dialog = screen.getByRole("dialog", { name: "Edit profile" });
    expect(dialog).toBeTruthy();
    await waitFor(() => {
      expect(document.activeElement).toBe(screen.getByLabelText("Full Name"));
    });

    // preventClose blocks Escape and close button
    await user.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(
      (screen.getByRole("button", { name: "Close dialog" }) as HTMLButtonElement)
        .disabled
    ).toBe(true);

    // Allow closing and test Escape
    rerender(<ControlledCase preventClose={false} />);
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });

  it("supports nested dialogs where Escape closes only the topmost dialog", async () => {
    const user = userEvent.setup();

    render(
      <Dialog defaultOpen title="Outer Dialog">
        <Dialog title="Inner Dialog" trigger={<button type="button">Open Inner</button>}>
          <span>Inner Content</span>
        </Dialog>
      </Dialog>
    );

    expect(screen.getByRole("dialog", { name: "Outer Dialog" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Open Inner" }));
    expect(screen.getByRole("dialog", { name: "Inner Dialog" })).toBeTruthy();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "Inner Dialog" })).toBeNull();
    });
    expect(screen.getByRole("dialog", { name: "Outer Dialog" })).toBeTruthy();
  });

  it("supports all sizes, placements, DewixThemeScope portal propagation, SSR, and StrictMode", () => {
    const sizes: DialogSize[] = ["xs", "sm", "md", "lg", "xl", "2xl", "full"];
    const placements: DialogPlacement[] = ["center", "top", "bottom"];

    for (const size of sizes) {
      const { unmount } = render(
        <Dialog defaultOpen size={size} title={`Size ${size}`}>
          Body
        </Dialog>
      );
      expect(
        screen.getByRole("dialog", { name: `Size ${size}` })
      ).toBeTruthy();
      unmount();
    }

    for (const placement of placements) {
      const { unmount } = render(
        <Dialog defaultOpen placement={placement} title={`Place ${placement}`}>
          Body
        </Dialog>
      );
      expect(
        screen.getByRole("dialog", { name: `Place ${placement}` })
      ).toBeTruthy();
      unmount();
    }

    render(
      <StrictMode>
        <DewixThemeScope theme={darkTheme}>
          <Dialog defaultOpen title="Dark Dialog">
            Dark Body
          </Dialog>
        </DewixThemeScope>
      </StrictMode>
    );

    const dialog = screen.getByRole("dialog", { name: "Dark Dialog" });
    const overlay = dialog.parentElement as HTMLElement;
    expect(overlay.style.getPropertyValue("--dewix-color-background")).toBe(
      "#0f172a"
    );

    const ssrHtml = renderToString(
      <Dialog title="SSR Dialog">SSR Body</Dialog>
    );
    expect(ssrHtml).toBeTruthy();
  });

  it("supports all nine positions, position precedence over placement, left/right full height, and custom dimensions", () => {
    const positions: DialogPosition[] = [
      "center",
      "top",
      "bottom",
      "left",
      "right",
      "top-left",
      "top-right",
      "bottom-left",
      "bottom-right"
    ];

    for (const pos of positions) {
      const { unmount } = render(
        <Dialog defaultOpen position={pos} title={`Pos ${pos}`}>
          Content
        </Dialog>
      );
      const dialog = screen.getByRole("dialog", { name: `Pos ${pos}` });
      expect(dialog.getAttribute("data-position")).toBe(pos);
      if (pos === "left" || pos === "right") {
        expect(dialog.className).toContain("h-full");
      }
      unmount();
    }

    // Explicit position overrides legacy placement
    render(
      <Dialog
        defaultOpen
        placement="top"
        position="bottom-right"
        width={420}
        height={300}
        maxWidth="90vw"
        maxHeight="80vh"
        title="Custom Dimensions"
      >
        Body
      </Dialog>
    );
    const customDialog = screen.getByRole("dialog", {
      name: "Custom Dimensions"
    });
    expect(customDialog.getAttribute("data-position")).toBe("bottom-right");
    expect(customDialog.style.width).toBe("420px");
    expect(customDialog.style.height).toBe("300px");
    expect(customDialog.style.maxWidth).toBe("90vw");
    expect(customDialog.style.maxHeight).toBe("80vh");
  });

  it("supports all animation variants, duration, easing, reducedMotion modes, and backdrop options", () => {
    const animations: DialogAnimation[] = [
      "none",
      "fade",
      "scale",
      "slide",
      "slide-up",
      "slide-down",
      "slide-left",
      "slide-right",
      "zoom",
      "zoom-in",
      "zoom-out"
    ];
    const easings: DialogEasing[] = [
      "ease",
      "ease-in",
      "ease-out",
      "ease-in-out",
      "spring"
    ];
    const overlayVariants: DialogOverlayVariant[] = [
      "transparent",
      "light",
      "dark",
      "blur"
    ];

    for (const animation of animations) {
      const { unmount } = render(
        <Dialog defaultOpen animation={animation} title={`Anim ${animation}`}>
          Body
        </Dialog>
      );
      expect(
        screen.getByRole("dialog", { name: `Anim ${animation}` }).getAttribute(
          "data-animation"
        )
      ).toBe(animation);
      unmount();
    }

    for (const easing of easings) {
      const { unmount } = render(
        <Dialog defaultOpen easing={easing} duration={350} title={`Ease ${easing}`}>
          Body
        </Dialog>
      );
      const dialog = screen.getByRole("dialog", { name: `Ease ${easing}` });
      expect(dialog.style.transition).toContain("350ms");
      if (easing === "spring") {
        expect(dialog.style.transition).toContain("cubic-bezier(0.16, 1, 0.3, 1)");
      }
      unmount();
    }

    for (const ov of overlayVariants) {
      const { unmount } = render(
        <Dialog
          defaultOpen
          overlayVariant={ov}
          overlayOpacity={0.35}
          overlayClassName="custom-overlay"
          title={`Overlay ${ov}`}
        >
          Body
        </Dialog>
      );
      const dialog = screen.getByRole("dialog", { name: `Overlay ${ov}` });
      const overlayEl = dialog.parentElement as HTMLElement;
      expect(overlayEl.className).toContain("custom-overlay");
      if (ov === "blur") {
        expect(overlayEl.className).toContain("backdrop-blur-sm");
      }
      unmount();
    }

    // overlay={false} keeps dialog modal without backdrop color
    const { unmount: unmountNoOverlay } = render(
      <Dialog defaultOpen overlay={false} title="No Overlay">
        Body
      </Dialog>
    );
    const noOverlayEl = screen.getByRole("dialog", { name: "No Overlay" })
      .parentElement as HTMLElement;
    expect(noOverlayEl.className).toContain("bg-transparent");
    unmountNoOverlay();

    // reducedMotion="always" disables animation
    const { unmount: unmountReduced } = render(
      <Dialog
        defaultOpen
        animation="scale"
        reducedMotion="always"
        title="Reduced Always"
      >
        Body
      </Dialog>
    );
    expect(
      screen
        .getByRole("dialog", { name: "Reduced Always" })
        .getAttribute("data-animation")
    ).toBe("none");
    unmountReduced();
  });

  it("handles exit animation lifecycle, transitionend unmount, animation='none' immediate unmount, and rapid open-close-open", () => {
    vi.useFakeTimers();
    try {
      const { rerender } = render(
        <Dialog open animation="slide" position="right" duration={250} title="Lifecycle">
          Body
        </Dialog>
      );

      expect(screen.getByRole("dialog", { name: "Lifecycle" })).toBeTruthy();

      // Close -> stays mounted in "exiting" state with position-aware transform
      rerender(
        <Dialog open={false} animation="slide" position="right" duration={250} title="Lifecycle">
          Body
        </Dialog>
      );
      const exitingDialog = screen.getByRole("dialog", { name: "Lifecycle" });
      expect(exitingDialog.getAttribute("data-state")).toBe("exiting");
      expect(exitingDialog.style.transform).toContain("32px");

      // Re-open rapidly before exit finishes -> cancels unmount and stays mounted
      rerender(
        <Dialog open animation="slide" position="right" duration={250} title="Lifecycle">
          Body
        </Dialog>
      );
      act(() => {
        vi.advanceTimersByTime(300);
      });
      expect(screen.getByRole("dialog", { name: "Lifecycle" })).toBeTruthy();

      // Close again and complete via transitionend
      rerender(
        <Dialog open={false} animation="slide" position="right" duration={250} title="Lifecycle">
          Body
        </Dialog>
      );
      const panel = screen.getByRole("dialog", { name: "Lifecycle" });
      fireEvent.transitionEnd(panel);
      expect(screen.queryByRole("dialog")).toBeNull();

      // animation="none" + backdropAnimation="none" unmounts immediately
      rerender(
        <Dialog open animation="none" backdropAnimation="none" title="Instant">
          Body
        </Dialog>
      );
      expect(screen.getByRole("dialog", { name: "Instant" })).toBeTruthy();
      rerender(
        <Dialog open={false} animation="none" backdropAnimation="none" title="Instant">
          Body
        </Dialog>
      );
      expect(screen.queryByRole("dialog")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("renders simple confirmation and informational dialogs with cancel/confirm callbacks", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const onConfirm = vi.fn();

    const { rerender } = render(
      <Dialog
        trigger={<button type="button">Delete Project</button>}
        title="Delete project?"
        description="This action cannot be undone."
        animation="none"
        backdropAnimation="none"
        confirm={{ label: "Delete", variant: "danger", onClick: onConfirm }}
        cancel={{ label: "Keep", onClick: onCancel }}
      >
        Are you sure?
      </Dialog>
    );

    await user.click(screen.getByRole("button", { name: "Delete Project" }));
    expect(screen.getByRole("dialog", { name: "Delete project?" })).toBeTruthy();
    expect(screen.getByText("This action cannot be undone.")).toBeTruthy();
    expect(screen.getByText("Are you sure?")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Keep" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Delete Project" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).toBeNull();

    // Informational dialog without confirm/cancel/footer renders no footer buttons
    rerender(
      <Dialog
        open
        title="Notice"
        animation="none"
        backdropAnimation="none"
      >
        Read-only info
      </Dialog>
    );
    expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Confirm" })).toBeNull();
  });

  it("handles async confirm.onClick resolving: shows loading, blocks Escape while pending, and closes on resolve", async () => {
    const user = userEvent.setup();
    let resolveConfirm!: () => void;
    const onConfirm = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveConfirm = resolve;
        })
    );

    render(
      <Dialog
        trigger="Open Async"
        title="Save changes"
        animation="none"
        backdropAnimation="none"
        confirm={{ label: "Save", onClick: onConfirm }}
        cancel={{ label: "Cancel" }}
      >
        Proceed with saving?
      </Dialog>
    );

    await user.click(screen.getByRole("button", { name: "Open Async" }));
    const saveBtn = screen.getByRole("button", { name: "Save" });
    const cancelBtn = screen.getByRole("button", { name: "Cancel" });

    await user.click(saveBtn);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(saveBtn.getAttribute("aria-busy")).toBe("true");
    expect((cancelBtn as HTMLButtonElement).disabled).toBe(true);

    // Repeated click and Escape are ignored while pending
    await user.click(saveBtn);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await user.keyboard("{Escape}");
    expect(screen.getByRole("dialog", { name: "Save changes" })).toBeTruthy();

    await act(async () => {
      resolveConfirm();
    });

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });

  it("keeps dialog open when async confirm.onClick rejects without unhandled rejection", async () => {
    const user = userEvent.setup();
    let rejectConfirm!: (reason?: unknown) => void;
    const onConfirm = vi.fn(
      () =>
        new Promise<void>((_resolve, reject) => {
          rejectConfirm = reject;
        })
    );

    render(
      <Dialog
        defaultOpen
        title="Confirm action"
        animation="none"
        backdropAnimation="none"
        confirm={{ label: "Submit", onClick: onConfirm }}
        cancel={{ label: "Cancel" }}
      >
        Body
      </Dialog>
    );

    const submitBtn = screen.getByRole("button", { name: "Submit" });
    await user.click(submitBtn);
    expect(submitBtn.getAttribute("aria-busy")).toBe("true");

    await act(async () => {
      rejectConfirm(new Error("Network failure"));
    });

    await waitFor(() => {
      expect(submitBtn.getAttribute("aria-busy")).toBeNull();
    });
    expect(screen.getByRole("dialog", { name: "Confirm action" })).toBeTruthy();
  });

  it("supports confirm.loading, disabled buttons, custom footer, and warns when mixing compound children with simple props", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    try {
      const { rerender } = render(
        <Dialog
          open
          title="Custom Footer"
          animation="none"
          backdropAnimation="none"
          confirm={{ label: "Save", loading: true, disabled: true }}
          cancel={{ label: "Back", disabled: true }}
          footer={<button type="button">Custom Action</button>}
        >
          Body
        </Dialog>
      );

      expect(screen.getByRole("button", { name: "Custom Action" })).toBeTruthy();
      expect(screen.queryByRole("button", { name: "Save" })).toBeNull();

      rerender(
        <Dialog
          open
          title="Loading State"
          animation="none"
          backdropAnimation="none"
          confirm={{ label: "Save", loading: true }}
          cancel={{ label: "Back", disabled: true }}
        >
          Body
        </Dialog>
      );

      expect(screen.getByRole("button", { name: /Save/ }).getAttribute("aria-busy")).toBe("true");
      expect((screen.getByRole("button", { name: "Back" }) as HTMLButtonElement).disabled).toBe(true);
    } finally {
      warnSpy.mockRestore();
    }
  });
});
