import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Accordion } from "../components/accordion/Accordion.js";
import { Avatar } from "../components/avatar/Avatar.js";
import { Badge } from "../components/badge/Badge.js";
import { Button } from "../components/button/Button.js";
import { Dialog } from "../components/dialog/Dialog.js";
import { Drawer } from "../components/drawer/Drawer.js";
import { DropdownMenu } from "../components/dropdown-menu/DropdownMenu.js";
import { Input } from "../components/input/Input.js";
import { Popover } from "../components/popover/Popover.js";
import { Select } from "../components/select/Select.js";
import { Tabs } from "../components/tabs/Tabs.js";
import { Toast } from "../components/toast/Toast.js";
import { Tooltip } from "../components/tooltip/Tooltip.js";
import { extractStyleProps, resolveStyleProps } from "./styling.utils.js";

afterEach(() => {
  cleanup();
});

describe("DEWIX Styling Props System", () => {
  it("resolves string/numeric CSS values, omits undefined keys, and gives consumer style highest precedence", () => {
    const { styleProps, restProps } = extractStyleProps({
      background: "#7c3aed",
      color: "#ffffff",
      radius: "12px",
      fontWeight: 600,
      width: 240,
      shadow: undefined,
      id: "btn-1"
    });

    expect(restProps).toEqual({ id: "btn-1" });

    const merged = resolveStyleProps(styleProps, { background: "#9333ea" });
    expect(merged).toEqual({
      background: "#9333ea",
      color: "#ffffff",
      borderRadius: "12px",
      fontWeight: 600,
      width: 240
    });
    expect("boxShadow" in (merged ?? {})).toBe(false);
    expect(resolveStyleProps({})).toBeUndefined();
  });

  it("applies styling props to Button, Input, Select, Badge, and Avatar while respecting consumer style precedence and sibling isolation", () => {
    render(
      <>
        <Button
          variant="primary"
          background="#7c3aed"
          color="#ffffff"
          borderColor="#6d28d9"
          borderWidth="2px"
          radius="12px"
          padding="12px 24px"
          fontSize="15px"
          fontWeight={600}
          shadow="0 4px 12px rgba(124, 58, 237, 0.2)"
          style={{ background: "#9333ea" }}
        >
          Custom Button
        </Button>
        <Button variant="primary">Default Sibling</Button>
        <Input
          label="Email"
          background="#f9fafb"
          borderColor="#d1d5db"
          radius="10px"
          padding="12px"
          fontSize="14px"
        />
        <Select
          label="Role"
          options={[{ label: "Dev", value: "dev" }]}
          background="#f0fdf4"
          radius="8px"
        />
        <Badge
          background="#ede9fe"
          color="#5b21b6"
          radius="6px"
          fontWeight={700}
        >
          Custom Badge
        </Badge>
        <Avatar
          name="Jane Doe"
          background="#0f172a"
          color="#f8fafc"
          width={56}
          height={56}
          radius="14px"
        />
      </>
    );

    const customBtn = screen.getByRole("button", { name: "Custom Button" });
    expect(customBtn.style.background).toBe("rgb(147, 51, 234)");
    expect(customBtn.style.color).toBe("rgb(255, 255, 255)");
    expect(customBtn.style.borderRadius).toBe("12px");
    expect(customBtn.style.fontWeight).toBe("600");
    expect(customBtn.hasAttribute("borderColor")).toBe(false);

    const siblingBtn = screen.getByRole("button", { name: "Default Sibling" });
    expect(siblingBtn.style.background).toBe("");

    const inputEl = screen.getByLabelText("Email");
    expect(inputEl.style.borderRadius).toBe("10px");
    expect(inputEl.style.padding).toBe("12px");

    const selectTrigger = screen.getByRole("combobox", { name: "Role" });
    expect(selectTrigger.style.borderRadius).toBe("8px");

    const badgeText = screen.getByText("Custom Badge").parentElement!;
    expect(badgeText.style.borderRadius).toBe("6px");
    expect(badgeText.style.fontWeight).toBe("700");

    const avatarEl = screen.getByLabelText("Jane Doe");
    expect(avatarEl.style.width).toBe("56px");
    expect(avatarEl.style.borderRadius).toBe("14px");
  });

  it("applies styling props to portal surfaces (Tooltip, Popover, Dialog, Drawer, DropdownMenu, Toast) and compound containers (Tabs, Accordion)", () => {
    render(
      <>
        <Tooltip
          open
          content="Tip"
          background="#1e1b4b"
          color="#eef2ff"
          radius="10px"
          padding="10px 14px"
        >
          <button type="button">TipTrigger</button>
        </Tooltip>

        <Popover
          open
          trigger={<button type="button">PopTrigger</button>}
          content={<div>Popover Body</div>}
          background="#faf5ff"
          borderColor="#c084fc"
          radius="14px"
          width={280}
        />

        <DropdownMenu
          open
          background="#fefce8"
          borderColor="#facc15"
          radius="12px"
          minWidth={220}
          trigger={<button type="button">MenuTrigger</button>}
          items={[{ label: "Action 1" }]}
        />

        <Toast
          variant="info"
          title="Styled Toast"
          background="#ecfeff"
          borderColor="#06b6d4"
          radius="16px"
          width={360}
          animation="none"
          animationDuration={0}
        />

        <Tabs
          defaultValue="a"
          background="#f1f5f9"
          radius="12px"
          padding="8px"
          items={[{ value: "a", label: "Tab A", content: "Content A" }]}
        />

        <Accordion
          background="#f8fafc"
          radius="12px"
          items={[{ value: "g", title: "General", content: "General settings" }]}
        />
      </>
    );

    const tooltip = screen.getByRole("tooltip");
    expect(tooltip.style.borderRadius).toBe("10px");
    expect(tooltip.style.padding).toBe("10px 14px");

    const popover = screen.getByText("Popover Body").closest('[role="dialog"]') as HTMLElement;
    expect(popover.style.borderRadius).toBe("14px");
    expect(popover.style.width).toBe("280px");

    const menu = screen.getByRole("menu");
    expect(menu.style.borderRadius).toBe("12px");
    expect(menu.style.minWidth).toBe("220px");

    const toast = screen.getByText("Styled Toast").closest('[role="status"]') as HTMLElement;
    expect(toast.style.borderRadius).toBe("16px");
    expect(toast.style.width).toBe("360px");

    const tabsRoot = screen.getByRole("tablist").parentElement!;
    expect(tabsRoot.style.borderRadius).toBe("12px");
    expect(tabsRoot.style.padding).toBe("8px");

    const accordionRoot = screen.getByRole("button", { name: "General" }).closest('[data-accordion-root="true"]') as HTMLElement;
    expect(accordionRoot.style.borderRadius).toBe("12px");

    cleanup();
    render(
      <Dialog
        open
        animation="none"
        backdropAnimation="none"
        background="#ffffff"
        radius="20px"
        padding="8px"
        title="Styled Dialog"
        content="Body"
      />
    );
    const dialog = screen.getByRole("dialog", { name: "Styled Dialog" });
    expect(dialog.style.borderRadius).toBe("20px");
    expect(dialog.style.padding).toBe("8px");

    cleanup();
    render(
      <Drawer
        open
        animation="none"
        backdropAnimation="none"
        background="#f8fafc"
        borderColor="#cbd5e1"
        title="Styled Drawer"
      >
        Drawer Body
      </Drawer>
    );
    const drawer = screen.getByRole("dialog", { name: "Styled Drawer" });
    expect(drawer.style.borderColor).toBe("rgb(203, 213, 225)");
  });
});
