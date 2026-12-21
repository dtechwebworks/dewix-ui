import { StrictMode, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { createDewix } from "dewixjs";
import { DewixProvider, useTheme } from "react-dewix";
import { createTheme, darkTheme, dewixTheme, lightTheme } from "@dewix/theme";
import { Accordion, ArticleSkeleton, Autocomplete, Avatar, AvatarGroup, Badge, Breadcrumb, Button, CardSkeleton, ChatSkeleton, Choice, ColorPicker, Combobox, CommandPalette, ContextMenu, DataTable, DatePicker, DewixThemeScope, Dialog, Drawer, DropdownMenu, FileUpload, Form, GridSkeleton, Input, ListSkeleton, MegaMenu, MenuBar, Navbar, NumberInput, OTPInput, Pagination, Popover, ProductSkeleton, ProfileSkeleton, Progress, RadioGroup, Rating, Select, Separator, Sidebar, Skeleton, SkeletonGroup, Slider, Spinner, SpinnerOverlay, Stepper, Switch, TableSkeleton, Tabs, Textarea, TimePicker, Toast, ToastProvider, Tooltip, toDewixThemeDefinition, useToast, type AccordionSize, type AccordionVariant, type AutocompleteSuggestionItem, type BreadcrumbSeparatorType, type BreadcrumbSize, type BreadcrumbVariant, type ComboboxOption, type CommandPaletteItem, type ContextMenuItemConfig, type DataTableColumn, type DataTableDensity, type DataTableSortItem, type DataTableVariant, type DateRange, type DialogAnimation, type DialogEasing, type DialogOverlayVariant, type DialogPosition, type DrawerAnimation, type DrawerPosition, type DrawerSize, type DropdownMenuPlacement, type DropdownMenuSize, type FileUploadItemState, type FormRef, type MegaMenuCategory, type MegaMenuSection, type MenuBarMenuConfig, type PaginationMode, type PaginationSize, type PaginationVariant, type ProgressAppearance, type ProgressSize, type SelectAlign, type SelectPlacement, type SidebarItem, type SkeletonAnimation, type StepperOrientation, type StepperSize, type StepperVariant, type TabsActivationMode, type TabsSize, type TabsVariant, type ToastAnimation, type ToastPosition } from "@dewix/react";
import "@dewix/react/styles.css";

const emeraldTheme = createTheme({
  name: "emerald",
  colors: {
    primary: "#059669",
    primaryForeground: "#ffffff"
  }
});

const purpleToastTheme = createTheme({
  name: "purple-toast",
  colors: {
    primary: "#7c3aed",
    primaryForeground: "#ffffff",
    background: "#ffffff",
    surface: "#f5f3ff",
    text: "#2e1065",
    textMuted: "#6b5b80",
    border: "#ddd6fe"
  }
});

const app = createDewix({
  theme: toDewixThemeDefinition(dewixTheme),
  themes: [
    toDewixThemeDefinition(lightTheme),
    toDewixThemeDefinition(darkTheme),
    toDewixThemeDefinition(emeraldTheme)
  ]
});

function Showcase() {
  const { name, mode, setTheme, setThemeValue } = useTheme();
  const [clicks, setClicks] = useState(0);
  const [selectedRole, setSelectedRole] = useState("dev");
  const [selectedStack, setSelectedStack] = useState<string[]>(["react"]);
  const [selectPlacement, setSelectPlacement] = useState<SelectPlacement>("bottom");
  const [selectAlign, setSelectAlign] = useState<SelectAlign>("start");
  const [controlledSelectOpen, setControlledSelectOpen] = useState(false);
  const [badgeTags, setBadgeTags] = useState(["React", "TypeScript", "DEWIX"]);
  const [avatarClicks, setAvatarClicks] = useState(0);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [demoDialogOpen, setDemoDialogOpen] = useState(false);
  const [dialogPosition, setDialogPosition] = useState<DialogPosition>("center");
  const [dialogAnimation, setDialogAnimation] = useState<DialogAnimation>("scale");
  const [dialogEasing, setDialogEasing] = useState<DialogEasing>("spring");
  const [dialogOverlay, setDialogOverlay] = useState<DialogOverlayVariant>("blur");
  const [controlledDrawerOpen, setControlledDrawerOpen] = useState(false);
  const [drawerPosition, setDrawerPosition] = useState<DrawerPosition>("right");
  const [drawerSize, setDrawerSize] = useState<DrawerSize>("md");
  const [drawerAnimation, setDrawerAnimation] = useState<DrawerAnimation>("slide");
  const [drawerModal, setDrawerModal] = useState(true);
  const [menuActionLog, setMenuActionLog] = useState("None");
  const [menuGridEnabled, setMenuGridEnabled] = useState(true);
  const [menuDensity, setMenuDensity] = useState("comfortable");
  const [controlledMenuOpen, setControlledMenuOpen] = useState(false);
  const [menuPlacement, setMenuPlacement] = useState<DropdownMenuPlacement>("bottom-start");
  const [menuSize, setMenuSize] = useState<DropdownMenuSize>("md");
  const [controlledTab, setControlledTab] = useState("overview");
  const [tabsVariant, setTabsVariant] = useState<TabsVariant>("underline");
  const [tabsSize, setTabsSize] = useState<TabsSize>("md");
  const [tabsActivation, setTabsActivation] = useState<TabsActivationMode>("automatic");
  const [closableTabs, setClosableTabs] = useState([
    { value: "tab-1", label: "index.tsx", content: "Main entry file" },
    { value: "tab-2", label: "Tabs.tsx", content: "Tabs component source" },
    { value: "tab-3", label: "Tabs.test.tsx", content: "Tabs unit tests" }
  ]);
  const [accordionVariant, setAccordionVariant] = useState<AccordionVariant>("default");
  const [accordionSize, setAccordionSize] = useState<AccordionSize>("md");
  const [controlledAccordion, setControlledAccordion] = useState<string[]>(["general"]);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [billingPlan, setBillingPlan] = useState("monthly");

  return (
    <DewixThemeScope
      style={{
        minHeight: "100vh",
        padding: 32,
        background: "var(--dewix-color-background)",
        color: "var(--dewix-color-text)",
        fontFamily: "var(--dewix-font-sans)"
      }}
    >
      <div style={{ maxWidth: 720, margin: "0 auto", display: "grid", gap: 24 }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>DEWIX UI Showcase</h1>
            <p data-testid="theme-status" style={{ margin: "4px 0 0", color: "var(--dewix-color-text-muted)" }}>
              Active theme: {name} ({mode})
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button variant="outline" size="sm" onClick={() => setTheme("dewix")}>
              DEWIX Brand
            </Button>
            <Button variant="outline" size="sm" onClick={() => setTheme("light")}>
              Light
            </Button>
            <Button variant="outline" size="sm" onClick={() => setTheme("dark")}>
              Dark
            </Button>
            <Button variant="outline" size="sm" onClick={() => setTheme("emerald")}>
              Custom Emerald
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setThemeValue("colors.primary", "#7c3aed")}
            >
              Override Violet
            </Button>
          </div>
        </header>

        <section>
          <h2>Buttons</h2>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Button variant="primary" onClick={() => setClicks((c) => c + 1)}>Primary</Button>
            <Button variant="secondary" onClick={() => setClicks((c) => c + 1)}>Secondary</Button>
            <Button variant="outline" onClick={() => setClicks((c) => c + 1)}>Outline</Button>
            <Button variant="ghost" onClick={() => setClicks((c) => c + 1)}>Ghost</Button>
            <Button variant="danger" onClick={() => setClicks((c) => c + 1)}>Danger</Button>
            <Button loading>Loading</Button>
            <Button disabled>Disabled</Button>
          </div>
          <p data-testid="click-count">Enabled clicks: {clicks}</p>
        </section>

        <section style={{ display: "grid", gap: 12 }}>
          <h2>Inputs</h2>
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            helperText="Validates on blur and change after touched"
            fullWidth
            validation={{
              required: "Email is required",
              pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Please enter a valid email address"
            }}
          />
          <Input
            label="Custom Code"
            placeholder="Must start with DWX-"
            fullWidth
            validation={{
              validate: (val) => val.startsWith("DWX-") || "Code must start with DWX-"
            }}
          />
        </section>

        <section style={{ display: "grid", gap: 12 }}>
          <h2>Select Showcase</h2>
          <Select
            label="Controlled Custom Select (Clearable)"
            placeholder="Select a role"
            clearable
            value={selectedRole}
            onChange={setSelectedRole}
            helperText={`Selected value: ${selectedRole || "none"}`}
            fullWidth
            options={[
              { label: "Developer", value: "dev" },
              { label: "Designer", value: "design" },
              { label: "Admin (Disabled)", value: "admin", disabled: true }
            ]}
          />
          <Select
            label="Multi-Select (Searchable & Grouped)"
            placeholder="Pick stack technologies"
            multiple
            searchable
            clearable
            value={selectedStack}
            onChange={setSelectedStack}
            helperText={`Selected: ${selectedStack.join(", ") || "none"}`}
            fullWidth
            options={[
              {
                label: "Frontend",
                options: [
                  { label: "React", value: "react" },
                  { label: "TypeScript", value: "ts" }
                ]
              },
              {
                label: "Backend",
                options: [
                  { label: "Node.js", value: "node" },
                  { label: "Rust (Disabled)", value: "rust", disabled: true }
                ]
              }
            ]}
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Select
              label="Native Select Variant"
              variant="native"
              placeholder="Choose a country"
              required
              fullWidth
              options={[
                { label: "India", value: "in" },
                { label: "United States", value: "us" }
              ]}
            />
            <Select
              label="Loading Select"
              loading
              placeholder="Fetching options..."
              emptyMessage="No options available"
              fullWidth
              options={[]}
            />
          </div>
          <Select
            label="Error Select"
            placeholder="Choose an option"
            error="Please select a valid environment"
            fullWidth
            options={[
              { label: "Staging", value: "staging" },
              { label: "Production", value: "prod" }
            ]}
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            <Select
              label="Small"
              size="sm"
              fullWidth
              options={[{ label: "Small option", value: "sm" }]}
            />
            <Select
              label="Medium"
              size="md"
              fullWidth
              options={[{ label: "Medium option", value: "md" }]}
            />
            <Select
              label="Large"
              size="lg"
              fullWidth
              options={[{ label: "Large option", value: "lg" }]}
            />
          </div>
          <Select
            label="Disabled Select"
            defaultValue="locked"
            disabled
            fullWidth
            options={[{ label: "Locked option", value: "locked" }]}
          />
          <div style={{ display: "grid", gap: 12, padding: 16, border: "1px solid var(--dewix-color-border)", borderRadius: "var(--dewix-radius-md)" }}>
            <h3 style={{ margin: 0 }}>Appearances, Positioning, Open State &amp; Custom Rendering</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Select appearance="outline" label="Outline" placeholder="Outline" fullWidth options={[{ label: "Option A", value: "a" }]} />
              <Select appearance="filled" label="Filled" placeholder="Filled" fullWidth options={[{ label: "Option A", value: "a" }]} />
              <Select appearance="soft" label="Soft" placeholder="Soft" fullWidth options={[{ label: "Option A", value: "a" }]} />
              <Select appearance="minimal" label="Minimal" placeholder="Minimal" fullWidth options={[{ label: "Option A", value: "a" }]} />
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "end" }}>
              <Select
                label="Placement"
                value={selectPlacement}
                onChange={(v) => setSelectPlacement(v as SelectPlacement)}
                options={[
                  { label: "bottom", value: "bottom" },
                  { label: "top", value: "top" },
                  { label: "left", value: "left" },
                  { label: "right", value: "right" },
                  { label: "auto", value: "auto" }
                ]}
              />
              <Select
                label="Align"
                value={selectAlign}
                onChange={(v) => setSelectAlign(v as SelectAlign)}
                options={[
                  { label: "start", value: "start" },
                  { label: "center", value: "center" },
                  { label: "end", value: "end" }
                ]}
              />
              <Button variant="outline" onClick={() => setControlledSelectOpen((o) => !o)}>
                {controlledSelectOpen ? "Close" : "Open"} Controlled
              </Button>
            </div>
            <Select
              label="Positioned & Custom Rendered Select"
              placement={selectPlacement}
              align={selectAlign}
              open={controlledSelectOpen}
              onOpenChange={setControlledSelectOpen}
              dropdownWidth="auto"
              defaultValue="pro"
              renderValue={(sel) =>
                sel && !Array.isArray(sel) ? <strong>Active: {sel.label}</strong> : null
              }
              options={[
                { label: "Starter", value: "starter", description: "Free tier", icon: <span>●</span> },
                { label: "Pro", value: "pro", description: "Team features", icon: <span>◆</span>, trailingIcon: <span>Pro</span> }
              ]}
              fullWidth
            />
            <div
              data-testid="nested-scroll-container"
              style={{
                height: 140,
                overflowY: "auto",
                padding: 16,
                border: "1px dashed var(--dewix-color-border)",
                borderRadius: "var(--dewix-radius-sm)"
              }}
            >
              <div style={{ height: 220, display: "grid", alignContent: "space-between" }}>
                <p style={{ margin: 0, fontSize: 12, color: "var(--dewix-color-text-muted)" }}>
                  Nested scroll container — scroll down and open Select:
                </p>
                <Select
                  label="Nested Scroll Select"
                  placeholder="Scroll & open"
                  options={[
                    { label: "Alpha", value: "alpha" },
                    { label: "Beta", value: "beta" },
                    { label: "Gamma", value: "gamma" }
                  ]}
                  fullWidth
                />
              </div>
            </div>
          </div>
        </section>

        <section style={{ display: "grid", gap: 12 }}>
          <h2>Textarea Showcase</h2>
          <Textarea
            label="Bio"
            placeholder="Tell us about your project..."
            helperText="Supports character counting with maxLength"
            maxLength={200}
            showCount
            fullWidth
          />
          <Textarea
            label="Error Textarea"
            defaultValue="Too short"
            error="Description must be at least 20 characters"
            resize="none"
            fullWidth
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Textarea label="Disabled Textarea" defaultValue="Cannot edit" disabled fullWidth />
            <Textarea label="Read-Only Textarea" defaultValue="Read-only content" readOnly fullWidth />
          </div>
        </section>

        <section style={{ display: "grid", gap: 16 }}>
          <h2>Choice Showcase</h2>
          <Choice
            type="checkbox"
            label="Accept terms"
            description="I agree to the DEWIX terms of service"
            helperText={`Accepted: ${acceptedTerms}`}
            checked={acceptedTerms}
            required
            onChange={setAcceptedTerms}
          />
          <Choice
            type="checkbox"
            label="Indeterminate selection"
            description="Partially selected items"
            indeterminate
            error="Please confirm all items"
          />
          <Switch
            label="Enable notifications"
            description={`Interactive controlled switch: ${notificationsEnabled ? "On" : "Off"}`}
            checked={notificationsEnabled}
            onChange={setNotificationsEnabled}
          />
          <div style={{ display: "grid", gap: 12, padding: 16, border: "1px solid var(--dewix-color-border)", borderRadius: "var(--dewix-radius-md)" }}>
            <h3 style={{ margin: 0 }}>Switch Variants, Sizes &amp; Color Schemes</h3>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              <Switch variant="solid" label="Solid" defaultChecked />
              <Switch variant="outline" label="Outline" defaultChecked />
              <Switch variant="soft" label="Soft" defaultChecked />
              <Switch variant="minimal" label="Minimal" defaultChecked />
            </div>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
              <Switch size="sm" label="Small" defaultChecked />
              <Switch size="md" label="Medium" defaultChecked />
              <Switch size="lg" label="Large" defaultChecked />
            </div>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              <Switch colorScheme="primary" label="Primary" defaultChecked />
              <Switch colorScheme="success" label="Success" defaultChecked />
              <Switch colorScheme="danger" label="Danger" defaultChecked />
              <Switch colorScheme="neutral" label="Neutral" defaultChecked />
            </div>
            <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
              <Switch labelPlacement="left" label="Left" defaultChecked />
              <Switch labelPlacement="right" label="Right" defaultChecked />
              <Switch labelPlacement="top" label="Top" defaultChecked />
              <Switch labelPlacement="bottom" label="Bottom" defaultChecked />
            </div>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              <Switch label="Unchecked" />
              <Switch label="Disabled" disabled defaultChecked />
              <Switch label="Read-Only" readOnly defaultChecked />
              <Switch label="Loading" loading defaultChecked />
              <Switch
                label="Custom Icons"
                size="lg"
                defaultChecked
                checkedIcon={<span style={{ fontSize: 10, fontWeight: 700 }}>✓</span>}
                uncheckedIcon={<span style={{ fontSize: 10, fontWeight: 700 }}>✕</span>}
              />
            </div>
          </div>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            <Choice
              type="radio"
              label="Single Radio A"
              name="single-radio"
              value="a"
              defaultChecked
            />
            <Choice
              type="radio"
              label="Disabled Radio B"
              name="single-radio"
              value="b"
              disabled
            />
          </div>
          <RadioGroup
            label="Billing Plan (Vertical)"
            description={`Selected plan: ${billingPlan}`}
            value={billingPlan}
            onChange={setBillingPlan}
            options={[
              { label: "Monthly", value: "monthly", description: "$19/month" },
              { label: "Yearly", value: "yearly", description: "$190/year" },
              { label: "Lifetime", value: "lifetime", disabled: true }
            ]}
          />
          <RadioGroup
            label="Orientation (Horizontal)"
            orientation="horizontal"
            defaultValue="compact"
            helperText="Horizontal layout"
            options={[
              { label: "Compact", value: "compact" },
              { label: "Comfortable", value: "comfortable" }
            ]}
          />
        </section>

        <DewixThemeScope
          theme={darkTheme}
          style={{
            padding: 20,
            borderRadius: "var(--dewix-radius-lg)",
            background: "var(--dewix-color-background)",
            color: "var(--dewix-color-text)",
            border: "1px solid var(--dewix-color-border)",
            display: "grid",
            gap: 12
          }}
        >
          <h2 style={{ margin: 0 }}>Isolated Dark Section</h2>
          <p style={{ margin: 0, color: "var(--dewix-color-text-muted)" }}>
            Always uses darkTheme regardless of outer theme selection.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Button variant="primary">Dark Primary</Button>
            <Button variant="outline">Dark Outline</Button>
            <Badge variant="dot" colorScheme="success">Dark Online</Badge>
            <Badge variant="soft" colorScheme="info">Dark Info</Badge>
            <Avatar name="Dark User" colorScheme="primary" />
            <AvatarGroup max={2} size="sm">
              <Avatar name="Ada Lovelace" />
              <Avatar name="Grace Hopper" />
              <Avatar name="Alan Turing" />
            </AvatarGroup>
          </div>
          <Input label="Dark Input" placeholder="Isolated dark input" fullWidth />
        </DewixThemeScope>

        <section style={{ display: "grid", gap: 16 }}>
          <h2>Badge Showcase</h2>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Badge variant="solid">Solid</Badge>
            <Badge variant="soft">Soft</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="subtle">Subtle</Badge>
            <Badge variant="dot">Dot</Badge>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Badge colorScheme="primary">Primary</Badge>
            <Badge colorScheme="secondary">Secondary</Badge>
            <Badge colorScheme="success">Success</Badge>
            <Badge colorScheme="danger">Danger</Badge>
            <Badge colorScheme="warning">Warning</Badge>
            <Badge colorScheme="info">Info</Badge>
            <Badge colorScheme="neutral">Neutral</Badge>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <Badge size="sm">Small</Badge>
            <Badge size="md">Medium</Badge>
            <Badge size="lg">Large</Badge>
            <Badge radius="sm">Radius SM</Badge>
            <Badge radius="md">Radius MD</Badge>
            <Badge radius="lg">Radius LG</Badge>
            <Badge radius="full">Radius Full</Badge>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Badge variant="outline" colorScheme="info" startIcon={<span>ℹ</span>}>
              Information
            </Badge>
            <Badge variant="soft" colorScheme="primary" endIcon={<span>→</span>}>
              Release v0.2.0
            </Badge>
            <Badge variant="dot" status="success">Active</Badge>
            <Badge variant="dot" status="pending">Pending</Badge>
            <Badge variant="dot" status="error">Failed</Badge>
            <Badge variant="dot" colorScheme="neutral">Offline</Badge>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            {badgeTags.map((tag) => (
              <Badge
                key={tag}
                colorScheme="primary"
                onRemove={() => setBadgeTags((prev) => prev.filter((t) => t !== tag))}
              >
                {tag}
              </Badge>
            ))}
            <Badge colorScheme="neutral" disabled onRemove={() => { }}>
              Locked Tag
            </Badge>
            <Badge variant="subtle" colorScheme="neutral">
              Extended Status Description Badge
            </Badge>
          </div>
        </section>

        <section style={{ display: "grid", gap: 16 }}>
          <h2>Avatar Showcase</h2>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <Avatar
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E%3Crect width='64' height='64' fill='%230f172b'/%3E%3Ctext x='50%25' y='54%25' font-size='22' fill='white' text-anchor='middle' dominant-baseline='middle' font-family='sans-serif'%3EDW%3C/text%3E%3C/svg%3E"
              alt="DEWIX Logo"
            />
            <Avatar name="John Doe" colorScheme="primary" />
            <Avatar fallback={<span>★</span>} colorScheme="warning" />
            <Avatar src="/missing-avatar.png" name="Failed Fallback" colorScheme="danger" />
            <Avatar />
            <Avatar
              name="Click Me"
              colorScheme="secondary"
              onClick={() => setAvatarClicks((c) => c + 1)}
            />
            <span style={{ fontSize: 12, color: "var(--dewix-color-text-muted)" }}>
              Avatar clicks: {avatarClicks}
            </span>
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <Avatar size="xs" name="XS" />
            <Avatar size="sm" name="SM" />
            <Avatar size="md" name="MD" />
            <Avatar size="lg" name="LG" />
            <Avatar size="xl" name="XL" />
            <Avatar size="2xl" name="2X" />
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <Avatar shape="circle" name="Circle" colorScheme="primary" />
            <Avatar shape="rounded" name="Rounded" colorScheme="primary" />
            <Avatar shape="square" name="Square" colorScheme="primary" />
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <Avatar colorScheme="primary" name="PR" />
            <Avatar colorScheme="secondary" name="SC" />
            <Avatar colorScheme="success" name="SU" />
            <Avatar colorScheme="danger" name="DA" />
            <Avatar colorScheme="warning" name="WA" />
            <Avatar colorScheme="info" name="IN" />
            <Avatar colorScheme="neutral" name="NE" />
          </div>
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap", alignItems: "center" }}>
            <AvatarGroup max={3} spacing="overlap">
              <Avatar name="John Doe" colorScheme="primary" />
              <Avatar name="Jane Smith" colorScheme="secondary" />
              <Avatar name="Alex Morgan" colorScheme="info" />
              <Avatar name="Sam Wilson" />
              <Avatar name="Chris Lee" />
            </AvatarGroup>
            <AvatarGroup max={4} spacing="comfortable" shape="rounded">
              <Avatar name="John Doe" />
              <Avatar name="Jane Smith" />
              <Avatar name="Alex Morgan" />
              <Avatar name="Sam Wilson" />
              <Avatar name="Chris Lee" />
            </AvatarGroup>
          </div>
        </section>

        <section style={{ display: "grid", gap: 16 }}>
          <h2>Tooltip Showcase</h2>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Tooltip content="Save your changes" placement="top">
              <Button variant="primary">Hover / Focus (Top)</Button>
            </Tooltip>
            <Tooltip content="Dark variant" variant="dark" placement="bottom">
              <Button variant="outline">Dark (Bottom)</Button>
            </Tooltip>
            <Tooltip content="Light variant" variant="light" placement="right">
              <Button variant="outline">Light (Right)</Button>
            </Tooltip>
            <Tooltip content="Auto theme variant" variant="auto" placement="left">
              <Button variant="outline">Auto (Left)</Button>
            </Tooltip>
            <Tooltip content="Click triggered tooltip" trigger="click">
              <Button variant="secondary">Click Trigger</Button>
            </Tooltip>
            <Tooltip
              content={<span>Interactive tooltip with <strong>rich</strong> content</span>}
              interactive
              size="lg"
            >
              <Button variant="ghost">Interactive</Button>
            </Tooltip>
            <Tooltip content="Disabled tooltip" disabled>
              <Button variant="outline">Disabled Tip</Button>
            </Tooltip>
          </div>
        </section>

        <section style={{ display: "grid", gap: 16 }}>
          <h2>Popover Showcase</h2>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Popover
              arrow
              trigger={<Button variant="primary">Simple Popover</Button>}
              content={
                <div style={{ display: "grid", gap: 8 }}>
                  <strong>Workspace Settings</strong>
                  <Input label="Workspace Name" placeholder="DEWIX UI" fullWidth />
                  <Button size="sm" variant="primary">Save</Button>
                </div>
              }
            />
            <Popover
              variant="elevated"
              placement="top"
              closeOnSelect
              trigger={<Button variant="outline">Elevated (Close on Select)</Button>}
              content={
                <div style={{ display: "grid", gap: 6 }}>
                  <Button size="sm" variant="ghost">Profile</Button>
                  <Button size="sm" variant="ghost">Billing</Button>
                </div>
              }
            />
            <Popover
              modal
              variant="bordered"
              trigger={<Button variant="secondary">Modal Popover</Button>}
              content={
                <div style={{ display: "grid", gap: 8 }}>
                  <strong>Confirm Action</strong>
                  <p style={{ margin: 0, color: "var(--dewix-color-text-muted)" }}>
                    Focus is trapped until closed with Escape or outside click.
                  </p>
                </div>
              }
            />
          </div>
        </section>

        <section style={{ display: "grid", gap: 16 }}>
          <h2>Dialog Showcase</h2>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Dialog
              trigger={<Button variant="danger">Delete Project</Button>}
              title="Delete project?"
              description="This action cannot be undone."
              content="Are you sure you want to permanently delete this project?"
              cancel={{ label: "Cancel" }}
              confirm={{ label: "Delete", variant: "danger" }}
            />

            <Button variant="primary" onClick={() => setProfileDialogOpen(true)}>
              Edit Profile (Controlled)
            </Button>
            <Dialog
              trigger={<Button variant="danger">Delete Project (Async Confirm)</Button>}
              title="Delete project?"
              description="This action cannot be undone."
              confirm={{
                label: "Delete",
                variant: "danger",
                onClick: () => new Promise((resolve) => setTimeout(resolve, 800))
              }}
              cancel={{ label: "Cancel" }}
            >
              Are you sure you want to permanently delete this project?
            </Dialog>
            <Dialog
              trigger={<Button variant="outline">Info Notice (No Footer)</Button>}
              title="System Maintenance"
              description="Scheduled maintenance window this Sunday."
              size="sm"
            >
              Services will remain available in read-only mode from 02:00 to 03:00 UTC.
            </Dialog>
            <Dialog
              trigger={<Button variant="secondary">Custom Footer</Button>}
              title="Export Report"
              description="Choose an export format."
              footer={
                <div style={{ display: "flex", gap: 8 }}>
                  <Button variant="outline" size="sm">Export CSV</Button>
                  <Button variant="primary" size="sm">Export PDF</Button>
                </div>
              }
            >
              Your report includes all active workspace metrics.
            </Dialog>
            <Dialog
              open={profileDialogOpen}
              onOpenChange={setProfileDialogOpen}
              title="Edit profile"
              description="Update your profile information."
              size="lg"
            >
              <div style={{ display: "grid", gap: 12 }}>
                <Input label="Display Name" defaultValue="John Doe" fullWidth />
                <Dialog
                  size="sm"
                  title="Nested Confirmation"
                  trigger={<Button variant="outline">Open Nested Dialog</Button>}
                >
                  <p style={{ margin: 0 }}>Pressing Escape closes only this nested dialog.</p>
                </Dialog>
              </div>
            </Dialog>

            <Button variant="secondary" onClick={() => setDemoDialogOpen(true)}>
              Open Positioned &amp; Animated Dialog
            </Button>
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Select
              label="Dialog Position"
              value={dialogPosition}
              onChange={(v) => setDialogPosition(v as DialogPosition)}
              options={[
                { label: "center", value: "center" },
                { label: "top", value: "top" },
                { label: "bottom", value: "bottom" },
                { label: "left", value: "left" },
                { label: "right", value: "right" },
                { label: "top-left", value: "top-left" },
                { label: "top-right", value: "top-right" },
                { label: "bottom-left", value: "bottom-left" },
                { label: "bottom-right", value: "bottom-right" }
              ]}
            />
            <Select
              label="Dialog Animation"
              value={dialogAnimation}
              onChange={(v) => setDialogAnimation(v as DialogAnimation)}
              options={[
                { label: "scale", value: "scale" },
                { label: "slide", value: "slide" },
                { label: "fade", value: "fade" },
                { label: "slide-up", value: "slide-up" },
                { label: "slide-down", value: "slide-down" },
                { label: "slide-left", value: "slide-left" },
                { label: "slide-right", value: "slide-right" },
                { label: "zoom", value: "zoom" },
                { label: "zoom-in", value: "zoom-in" },
                { label: "zoom-out", value: "zoom-out" },
                { label: "none", value: "none" }
              ]}
            />
            <Select
              label="Easing"
              value={dialogEasing}
              onChange={(v) => setDialogEasing(v as DialogEasing)}
              options={[
                { label: "spring", value: "spring" },
                { label: "ease-out", value: "ease-out" },
                { label: "ease-in-out", value: "ease-in-out" },
                { label: "ease", value: "ease" },
                { label: "ease-in", value: "ease-in" }
              ]}
            />
            <Select
              label="Backdrop"
              value={dialogOverlay}
              onChange={(v) => setDialogOverlay(v as DialogOverlayVariant)}
              options={[
                { label: "blur", value: "blur" },
                { label: "dark", value: "dark" },
                { label: "light", value: "light" },
                { label: "transparent", value: "transparent" }
              ]}
            />
          </div>
          <Dialog
            open={demoDialogOpen}
            onOpenChange={setDemoDialogOpen}
            position={dialogPosition}
            animation={dialogAnimation}
            easing={dialogEasing}
            duration={250}
            overlayVariant={dialogOverlay}
            title={`Dialog (${dialogPosition} / ${dialogAnimation})`}
            description="Position-aware layout and CSS transition lifecycle."
          >
            <p style={{ margin: 0 }}>
              Close via Escape, backdrop click, or the close button to observe the exit animation.
            </p>
          </Dialog>
        </section>

        <section
          style={{
            marginTop: 24,
            padding: 20,
            borderRadius: "var(--dewix-radius-lg)",
            background: "var(--dewix-color-surface)",
            border: "var(--dewix-border-width-thin) solid var(--dewix-color-border)"
          }}
        >
          <h2 style={{ marginTop: 0 }}>Drawer Showcase</h2>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", marginBottom: 16 }}>
            <Button variant="primary" onClick={() => setControlledDrawerOpen(true)}>
              Open Controlled Drawer
            </Button>
            <Drawer
              trigger={<Button variant="outline">Simple Drawer + Footer</Button>}
              title="Project settings"
              description="Manage your project preferences."
              position="right"
              size="md"
              footer={
                <div style={{ display: "flex", gap: 8 }}>
                  <Button variant="outline" size="sm">Reset</Button>
                  <Button variant="primary" size="sm">Save</Button>
                </div>
              }
            >
              <div style={{ display: "grid", gap: 12 }}>
                <Input label="Project Name" defaultValue="DEWIX UI" fullWidth />
                <Switch label="Enable analytics" defaultChecked />
              </div>
            </Drawer>
            <Drawer
              trigger={<Button variant="secondary">Nested Drawer</Button>}
              title="Parent Drawer"
              description="Configured with single-component props."
              content={
                <>
                  <p style={{ marginTop: 0 }}>
                    You can configure custom headers, scrollable body, footers, and nested drawers.
                  </p>
                  <Drawer
                    trigger={<Button variant="outline" size="sm">Open Nested Left Drawer</Button>}
                    title="Nested Drawer"
                    position="left"
                    size="sm"
                  >
                    <p style={{ margin: 0 }}>Pressing Escape closes only this nested drawer.</p>
                  </Drawer>
                </>
              }
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
            <Select
              label="Drawer Position"
              value={drawerPosition}
              onChange={(v) => setDrawerPosition(v as DrawerPosition)}
              options={[
                { label: "right", value: "right" },
                { label: "left", value: "left" },
                { label: "top", value: "top" },
                { label: "bottom", value: "bottom" }
              ]}
            />
            <Select
              label="Drawer Size"
              value={drawerSize}
              onChange={(v) => setDrawerSize(v as DrawerSize)}
              options={[
                { label: "sm", value: "sm" },
                { label: "md", value: "md" },
                { label: "lg", value: "lg" },
                { label: "xl", value: "xl" },
                { label: "full", value: "full" }
              ]}
            />
            <Select
              label="Drawer Animation"
              value={drawerAnimation}
              onChange={(v) => setDrawerAnimation(v as DrawerAnimation)}
              options={[
                { label: "slide", value: "slide" },
                { label: "fade", value: "fade" },
                { label: "scale", value: "scale" },
                { label: "none", value: "none" }
              ]}
            />
            <div style={{ display: "flex", alignItems: "flex-end", paddingBottom: 6 }}>
              <Switch
                label="Modal Mode"
                checked={drawerModal}
                onChange={setDrawerModal}
              />
            </div>
          </div>

          <Drawer
            open={controlledDrawerOpen}
            onOpenChange={setControlledDrawerOpen}
            position={drawerPosition}
            size={drawerSize}
            animation={drawerAnimation}
            modal={drawerModal}
            overlay={drawerModal}
            closeOnInteractOutside={drawerModal}
            title={`Drawer (${drawerPosition} / ${drawerSize} / ${drawerAnimation})`}
            description={drawerModal ? "Modal mode with focus trap and backdrop." : "Non-modal mode allowing background interaction."}
          >
            <p style={{ margin: 0 }}>
              Configured with position={drawerPosition}, size={drawerSize}, animation={drawerAnimation}.
            </p>
          </Drawer>
        </section>

        <section
          style={{
            marginTop: 24,
            padding: 20,
            borderRadius: "var(--dewix-radius-lg)",
            background: "var(--dewix-color-surface)",
            border: "var(--dewix-border-width-thin) solid var(--dewix-color-border)"
          }}
        >
          <h2 style={{ marginTop: 0 }}>DropdownMenu Showcase</h2>
          <p style={{ marginTop: 0, color: "var(--dewix-color-text-muted)" }}>
            Last action: <strong>{menuActionLog}</strong> | Grid:{" "}
            <strong>{menuGridEnabled ? "On" : "Off"}</strong> | Density:{" "}
            <strong>{menuDensity}</strong>
          </p>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", marginBottom: 16 }}>
            <DropdownMenu
              trigger={<Button variant="primary">Simple Menu</Button>}
              items={[
                { type: "label", label: "Workspace" },
                {
                  label: "Edit",
                  shortcut: "⌘E",
                  startIcon: <span>✎</span>,
                  onSelect: () => setMenuActionLog("Edit")
                },
                {
                  label: "Duplicate",
                  shortcut: "⌘D",
                  startIcon: <span>⧉</span>,
                  onSelect: () => setMenuActionLog("Duplicate")
                },
                {
                  label: "Archive (Disabled)",
                  disabled: true
                },
                { type: "separator" },
                {
                  label: "Delete",
                  variant: "danger",
                  shortcut: "⌫",
                  onSelect: () => setMenuActionLog("Delete")
                }
              ]}
            />

<DropdownMenu
  trigger={<Button variant="primary">Simple Menu</Button>}
  items={[
    { type: "label", label: "Workspace" },
    {
      label: "Edit",
      shortcut: "⌘E",
      onSelect: () => setMenuActionLog("Edit"),
    },
    {
      label: "Export",
      startIcon: <span>📁</span>,
      type: "sub",
      items: [
        {
          label: "Export as PDF",
          onSelect: () => setMenuActionLog("PDF"),
        },
        {
          label: "Export as PNG",
          onSelect: () => setMenuActionLog("PNG"),
        },
        {
          label: "Export as CSV",
          onSelect: () => setMenuActionLog("CSV"),
        },
      ],
    },
    {
      label: "Share",
      type: "sub",
      items: [
        {
          label: "Copy link",
          onSelect: () => setMenuActionLog("Copy link"),
        },
        {
          label: "Invite people",
          onSelect: () => setMenuActionLog("Invite"),
        },
      ],
    },
    { type: "separator" },
    {
      label: "Delete",
      variant: "danger",
      onSelect: () => setMenuActionLog("Delete"),
    },
  ]}
/>

            <DropdownMenu
              placement={menuPlacement}
              size={menuSize}
              trigger={<Button variant="secondary">Checkbox, Radio &amp; Submenus</Button>}
              items={[
                { type: "label", label: "View Options" },
                {
                  type: "checkbox",
                  label: "Show Grid",
                  checked: menuGridEnabled,
                  onCheckedChange: setMenuGridEnabled,
                  shortcut: "⌘G",
                },
                { type: "separator" },
                { type: "label", label: "Density" },
                {
                  type: "radio-group",
                  value: menuDensity,
                  onValueChange: setMenuDensity,
                  items: [
                    { value: "compact", label: "Compact" },
                    { value: "comfortable", label: "Comfortable" },
                    { value: "spacious", label: "Spacious" },
                  ],
                },
                { type: "separator" },
                {
                  type: "sub",
                  label: "Export As",
                  items: [
                    { label: "PDF Document", onSelect: () => setMenuActionLog("Export PDF") },
                    { label: "PNG Image", onSelect: () => setMenuActionLog("Export PNG") },
                    {
                      type: "sub",
                      label: "More Formats",
                      items: [
                        { label: "SVG Vector", onSelect: () => setMenuActionLog("Export SVG") },
                        { label: "JSON Data", onSelect: () => setMenuActionLog("Export JSON") },
                      ],
                    },
                  ],
                },
              ]}
            />

            <DropdownMenu
              open={controlledMenuOpen}
              onOpenChange={setControlledMenuOpen}
              variant="bordered"
              trigger={
                <Button variant="outline">
                  Controlled ({controlledMenuOpen ? "Open" : "Closed"})
                </Button>
              }
              items={[
                { label: "Refresh", onSelect: () => setMenuActionLog("Refresh") },
                { label: "Settings", onSelect: () => setMenuActionLog("Settings") }
              ]}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
            <Select
              label="Menu Placement"
              value={menuPlacement}
              onChange={(v) => setMenuPlacement(v as DropdownMenuPlacement)}
              options={[
                { label: "bottom-start", value: "bottom-start" },
                { label: "bottom-end", value: "bottom-end" },
                { label: "top-start", value: "top-start" },
                { label: "top-end", value: "top-end" },
                { label: "right-start", value: "right-start" },
                { label: "left-start", value: "left-start" }
              ]}
            />
            <Select
              label="Menu Size"
              value={menuSize}
              onChange={(v) => setMenuSize(v as DropdownMenuSize)}
              options={[
                { label: "sm", value: "sm" },
                { label: "md", value: "md" },
                { label: "lg", value: "lg" }
              ]}
            />
          </div>
        </section>

        <section
          style={{
            marginTop: 24,
            padding: 20,
            borderRadius: "var(--dewix-radius-lg)",
            background: "var(--dewix-color-surface)",
            border: "var(--dewix-border-width-thin) solid var(--dewix-color-border)"
          }}
        >
          <h2 style={{ marginTop: 0 }}>Tabs Showcase</h2>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 16 }}>
            <Select
              label="Tabs Variant"
              value={tabsVariant}
              onChange={(v) => setTabsVariant(v as TabsVariant)}
              options={[
                { label: "underline", value: "underline" },
                { label: "pills", value: "pills" },
                { label: "enclosed", value: "enclosed" },
                { label: "soft", value: "soft" },
                { label: "segmented", value: "segmented" }
              ]}
            />
            <Select
              label="Tabs Size"
              value={tabsSize}
              onChange={(v) => setTabsSize(v as TabsSize)}
              options={[
                { label: "sm", value: "sm" },
                { label: "md", value: "md" },
                { label: "lg", value: "lg" }
              ]}
            />
            <Select
              label="Activation Mode"
              value={tabsActivation}
              onChange={(v) => setTabsActivation(v as TabsActivationMode)}
              options={[
                { label: "automatic", value: "automatic" },
                { label: "manual", value: "manual" }
              ]}
            />
          </div>

          <h3>Controlled Simple API (Icons, Badges, Disabled)</h3>
          <Tabs
            value={controlledTab}
            onValueChange={setControlledTab}
            variant={tabsVariant}
            size={tabsSize}
            activationMode={tabsActivation}
            items={[
              {
                value: "overview",
                label: "Overview",
                icon: <span>●</span>,
                content: <p style={{ margin: 0 }}>Overview panel (active: {controlledTab})</p>
              },
              {
                value: "activity",
                label: "Activity",
                badge: 12,
                content: <p style={{ margin: 0 }}>Recent workspace activity feed.</p>
              },
              {
                value: "settings",
                label: "Settings",
                content: <p style={{ margin: 0 }}>Workspace configuration options.</p>
              },
              {
                value: "billing",
                label: "Billing (Disabled)",
                disabled: true,
                content: <p style={{ margin: 0 }}>Disabled</p>
              }
            ]}
          />

          <h3 style={{ marginTop: 24 }}>Vertical Data-Driven Tabs (keepMounted)</h3>
          <Tabs
            defaultValue="profile"
            orientation="vertical"
            variant="pills"
            keepMounted
            items={[
              {
                value: "profile",
                label: "Profile",
                content: <Input label="Keep-mounted Input" defaultValue="Preserved across tab switches" />
              },
              {
                value: "security",
                label: "Security",
                badge: "2",
                content: <p style={{ margin: 0 }}>Two-factor authentication is enabled.</p>
              },
              {
                value: "notifications",
                label: "Notifications",
                content: <Switch label="Email alerts" defaultChecked />
              }
            ]}
          />

          <h3 style={{ marginTop: 24 }}>Closable &amp; Scrollable Tabs</h3>
          <Tabs
            variant="enclosed"
            items={closableTabs.map((t) => ({
              ...t,
              closable: closableTabs.length > 1,
              onClose: (val) =>
                setClosableTabs((prev) => prev.filter((item) => item.value !== val)),
              content: <p style={{ margin: 0 }}>{t.content}</p>
            }))}
          />
          <div style={{ marginTop: 12, maxWidth: 420 }}>
            <Tabs
              defaultValue="m1"
              variant="soft"
              hideScrollbar
              items={Array.from({ length: 10 }, (_, idx) => ({
                value: `m${idx + 1}`,
                label: `Module ${idx + 1}`,
                content: <p style={{ margin: 0 }}>Scrollable tab panel {idx + 1} (scrollbar hidden)</p>
              }))}
            />
          </div>
        </section>

        <section
          style={{
            marginTop: 24,
            padding: 20,
            borderRadius: "var(--dewix-radius-lg)",
            background: "var(--dewix-color-surface)",
            border: "var(--dewix-border-width-thin) solid var(--dewix-color-border)"
          }}
        >
          <h2 style={{ marginTop: 0 }}>Accordion Showcase</h2>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 16 }}>
            <Select
              label="Accordion Variant"
              value={accordionVariant}
              onChange={(v) => setAccordionVariant(v as AccordionVariant)}
              options={[
                { label: "default", value: "default" },
                { label: "bordered", value: "bordered" },
                { label: "separated", value: "separated" },
                { label: "contained", value: "contained" },
                { label: "ghost", value: "ghost" }
              ]}
            />
            <Select
              label="Accordion Size"
              value={accordionSize}
              onChange={(v) => setAccordionSize(v as AccordionSize)}
              options={[
                { label: "sm", value: "sm" },
                { label: "md", value: "md" },
                { label: "lg", value: "lg" }
              ]}
            />
          </div>

          <h3>Simple API (Single Mode, Icons, Badges, Disabled)</h3>
          <Accordion
            type="single"
            defaultValue="general"
            variant={accordionVariant}
            size={accordionSize}
            items={[
              {
                value: "general",
                title: "General settings",
                subtitle: "Workspace name and defaults",
                startIcon: <span>⚙</span>,
                badge: "Active",
                content: <p style={{ margin: 0 }}>Configure general workspace settings and preferences.</p>
              },
              {
                value: "security",
                title: "Security",
                startIcon: <span>🔒</span>,
                badge: 2,
                content: <p style={{ margin: 0 }}>Manage 2FA, sessions, and API tokens.</p>
              },
              {
                value: "billing",
                title: "Billing (Disabled)",
                disabled: true,
                content: <p style={{ margin: 0 }}>Disabled section</p>
              }
            ]}
          />

          <h3 style={{ marginTop: 24 }}>Controlled Multiple Data-Driven Accordion (Lazy + Nested)</h3>
          <Accordion
            type="multiple"
            value={controlledAccordion}
            onValueChange={setControlledAccordion}
            variant="separated"
            lazyMount
            keepMounted={false}
            items={[
              {
                value: "general",
                title: "Account Details",
                badge: "Controlled",
                indicator: <span>+</span>,
                content: (
                  <div style={{ display: "grid", gap: 12 }}>
                    <Input label="Display Name" defaultValue="Alex Morgan" />
                    <Accordion
                      type="single"
                      variant="bordered"
                      size="sm"
                      items={[
                        {
                          value: "nested-1",
                          title: "Nested Sub-section",
                          content: "Nested accordion content with independent keyboard navigation."
                        }
                      ]}
                    />
                  </div>
                )
              },
              {
                value: "notifications",
                title: "Notifications",
                content: <Switch label="Weekly digest emails" defaultChecked />
              }
            ]}
          />
        </section>

        <ToastShowcaseSection />

        <section
          style={{
            marginTop: 24,
            padding: 20,
            borderRadius: "var(--dewix-radius-lg)",
            background: "var(--dewix-color-surface)",
            border: "var(--dewix-border-width-thin) solid var(--dewix-color-border)"
          }}
        >
          <h2 style={{ marginTop: 0 }}>Custom Styling Props Showcase</h2>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", marginBottom: 16 }}>
            <Button variant="primary">Default DEWIX Button</Button>
            <Button
              color="#ffffff"
              background="#7c3aed"
              borderColor="#6d28d9"
              radius="12px"
              padding="12px 24px"
              fontSize="15px"
              fontWeight={600}
              shadow="0 4px 12px rgba(124, 58, 237, 0.2)"
            >
              Custom Purple Button
            </Button>
            <Button
              variant="primary"
              background="#7c3aed"
              color="#ffffff"
              style={{ background: "#9333ea" }}
            >
              Consumer style wins (#9333ea)
            </Button>
            <Badge
              background="#ede9fe"
              color="#5b21b6"
              borderColor="#c4b5fd"
              borderWidth="1px"
              radius="8px"
              padding="6px 12px"
              fontWeight={600}
            >
              Custom Badge
            </Badge>
            <Avatar
              name="Custom User"
              background="#0f766e"
              color="#f0fdfa"
              radius="14px"
              width={48}
              height={48}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16, marginBottom: 16 }}>
            <Input
              label="Custom Input"
              placeholder="Styled via props..."
              color="#111827"
              background="#f9fafb"
              borderColor="#d1d5db"
              radius="10px"
              padding="12px"
              fontSize="14px"
            />
            <Select
              label="Custom Select"
              placeholder="Choose option"
              options={[
                { label: "Option A", value: "a" },
                { label: "Option B", value: "b" }
              ]}
              background="#f5f3ff"
              borderColor="#c4b5fd"
              radius="10px"
              color="#4c1d95"
            />
          </div>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", marginBottom: 16 }}>
            <Dialog
              trigger={<Button variant="outline">Custom Styled Dialog</Button>}
              background="#faf5ff"
              borderColor="#c084fc"
              radius="20px"
              padding="8px"
              shadow="0 20px 40px rgba(124, 58, 237, 0.25)"
              title="Custom Dialog"
              description="Styled directly via Dialog props."
            >
              Dialog panel inherits custom background, radius, padding, and shadow.
            </Dialog>

            <DropdownMenu
              trigger={<Button variant="outline">Custom Styled Menu</Button>}
              background="#fffbeb"
              borderColor="#fcd34d"
              radius="14px"
              padding="8px"
              minWidth={220}
              items={[
                { label: "Edit", onSelect: () => {} },
                { label: "Share", onSelect: () => {} }
              ]}
            />
          </div>

          <Accordion
            background="#f8fafc"
            borderColor="#cbd5e1"
            radius="12px"
            shadow="0 2px 8px rgba(15, 23, 42, 0.06)"
            defaultValue="s1"
            variant="bordered"
            items={[
              {
                value: "s1",
                title: "Custom Styled Accordion",
                content: "Styled directly with background, borderColor, radius, and shadow props."
              }
            ]}
          />

          <div style={{ marginTop: 16, maxWidth: 420 }}>
            <Toast
              variant="info"
              title="Custom Styled Toast"
              description="Direct background, borderColor, radius, and shadow props."
              background="#f0f9ff"
              borderColor="#7dd3fc"
              color="#0c4a6e"
              radius="16px"
              shadow="0 10px 25px rgba(2, 132, 199, 0.15)"
            />
          </div>
        </section>

        <ProgressShowcaseSection />

        <SkeletonShowcaseSection />

        <SpinnerShowcaseSection />

        <SeparatorShowcaseSection />

        <BreadcrumbShowcaseSection />

        <PaginationShowcaseSection />

        <StepperShowcaseSection />

        <DatePickerShowcaseSection />

        <TimePickerShowcaseSection />

        <FormShowcaseSection />

        <FileUploadShowcaseSection />

        <ComboboxShowcaseSection />

        <AutocompleteShowcaseSection />

        <NumberInputShowcaseSection />

        <SliderShowcaseSection />

        <OTPInputShowcaseSection />

        <RatingShowcaseSection />

        <ColorPickerShowcaseSection />

        <NavbarShowcaseSection />

        <SidebarShowcaseSection />

        <MegaMenuShowcaseSection />

        <MenuBarShowcaseSection />

        <CommandPaletteShowcaseSection />

        <ContextMenuShowcaseSection />

        <DataTableShowcaseSection />
      </div>
    </DewixThemeScope>
  );
}

function StepperShowcaseSection() {
  const [activeStep, setActiveStep] = useState(1);
  const [orientation, setOrientation] = useState<StepperOrientation>("horizontal");
  const [variant, setVariant] = useState<StepperVariant>("default");
  const [size, setSize] = useState<StepperSize>("md");
  const [linear, setLinear] = useState(true);
  const [completedMsg, setCompletedMsg] = useState("");

  return (
    <section
      style={{
        marginTop: 24,
        padding: 20,
        borderRadius: "var(--dewix-radius-lg)",
        background: "var(--dewix-color-surface)",
        border: "var(--dewix-border-width-thin) solid var(--dewix-color-border)"
      }}
    >
      <h2 style={{ marginTop: 0 }}>Stepper Showcase</h2>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, marginBottom: 16 }}>
        <Select
          label="Orientation"
          value={orientation}
          onChange={(v) => setOrientation(v as StepperOrientation)}
          options={[
            { label: "horizontal", value: "horizontal" },
            { label: "vertical", value: "vertical" }
          ]}
        />
        <Select
          label="Variant"
          value={variant}
          onChange={(v) => setVariant(v as StepperVariant)}
          options={[
            { label: "default", value: "default" },
            { label: "numbered", value: "numbered" },
            { label: "dots", value: "dots" },
            { label: "pills", value: "pills" },
            { label: "compact", value: "compact" }
          ]}
        />
        <Select
          label="Size"
          value={size}
          onChange={(v) => setSize(v as StepperSize)}
          options={[
            { label: "sm", value: "sm" },
            { label: "md", value: "md" },
            { label: "lg", value: "lg" }
          ]}
        />
        <div style={{ display: "flex", alignItems: "flex-end", paddingBottom: 6 }}>
          <Switch label="Linear Mode" checked={linear} onChange={setLinear} />
        </div>
      </div>

      <Stepper
        activeStep={activeStep}
        onStepChange={(s) => {
          setActiveStep(s);
          setCompletedMsg("");
        }}
        orientation={orientation}
        variant={variant}
        size={size}
        linear={linear}
        background="var(--dewix-color-background)"
        padding="16px"
        radius="12px"
        steps={[
          {
            label: "Account",
            description: "Create your account",
            content: (
              <div style={{ display: "grid", gap: 10 }}>
                <Input label="Email" defaultValue="alex@dewix.dev" />
              </div>
            )
          },
          {
            label: "Profile",
            description: "Complete your profile",
            optional: true,
            content: (
              <div style={{ display: "grid", gap: 10 }}>
                <Input label="Display Name" defaultValue="Alex Morgan" />
              </div>
            )
          },
          {
            label: "Verification",
            description: "Check identity",
            status: "error",
            errorMessage: "Phone verification pending",
            content: <p style={{ margin: 0 }}>Please verify your phone number to proceed.</p>
          },
          {
            label: "Complete",
            description: "Finish setup",
            content: <p style={{ margin: 0 }}>All set! Review and submit your workspace.</p>
          }
        ]}
      />

      <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 12 }}>
        <Button
          size="sm"
          variant="outline"
          disabled={activeStep <= 0}
          onClick={() => setActiveStep((s) => Math.max(0, s - 1))}
        >
          Back
        </Button>
        <Button
          size="sm"
          variant="primary"
          onClick={() => {
            if (activeStep < 3) {
              setActiveStep((s) => s + 1);
            } else {
              setCompletedMsg("Setup completed!");
            }
          }}
        >
          {activeStep < 3 ? "Next" : "Finish"}
        </Button>
        {completedMsg && (
          <span style={{ fontSize: 13, color: "var(--dewix-color-success)" }}>
            {completedMsg}
          </span>
        )}
      </div>
    </section>
  );
}

function PaginationShowcaseSection() {
  const [page, setPage] = useState(5);
  const [pageSize, setPageSize] = useState(10);
  const [variant, setVariant] = useState<PaginationVariant>("default");
  const [size, setSize] = useState<PaginationSize>("md");
  const [mode, setMode] = useState<PaginationMode>("full");

  return (
    <section
      style={{
        marginTop: 24,
        padding: 20,
        borderRadius: "var(--dewix-radius-lg)",
        background: "var(--dewix-color-surface)",
        border: "var(--dewix-border-width-thin) solid var(--dewix-color-border)"
      }}
    >
      <h2 style={{ marginTop: 0 }}>Pagination Showcase</h2>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 16 }}>
        <Select
          label="Variant"
          value={variant}
          onChange={(v) => setVariant(v as PaginationVariant)}
          options={[
            { label: "default", value: "default" },
            { label: "outlined", value: "outlined" },
            { label: "filled", value: "filled" },
            { label: "soft", value: "soft" },
            { label: "minimal", value: "minimal" },
            { label: "rounded", value: "rounded" }
          ]}
        />
        <Select
          label="Size"
          value={size}
          onChange={(v) => setSize(v as PaginationSize)}
          options={[
            { label: "sm", value: "sm" },
            { label: "md", value: "md" },
            { label: "lg", value: "lg" }
          ]}
        />
        <Select
          label="Mode"
          value={mode}
          onChange={(v) => setMode(v as PaginationMode)}
          options={[
            { label: "full", value: "full" },
            { label: "compact", value: "compact" },
            { label: "simple", value: "simple" },
            { label: "minimal", value: "minimal" }
          ]}
        />
      </div>

      <div style={{ display: "grid", gap: 18 }}>
        <Pagination
          total={250}
          page={page}
          onPageChange={setPage}
          pageSize={pageSize}
          pageSizeOptions={[10, 20, 50, 100]}
          onPageSizeChange={setPageSize}
          variant={variant}
          size={size}
          mode={mode}
          showFirstLast
          showInfo
          showQuickJumper
        />

        <Pagination
          defaultPage={3}
          total={120}
          pageSize={10}
          variant="rounded"
          showInfo
          infoPosition="end"
          activePageStyle={{ background: "#7c3aed", color: "#ffffff" }}
        />

        <Pagination
          total={80}
          pageSize={10}
          mode="simple"
          loading
          showInfo
          infoPosition="top"
        />
      </div>
    </section>
  );
}

function BreadcrumbShowcaseSection() {
  const [variant, setVariant] = useState<BreadcrumbVariant>("default");
  const [size, setSize] = useState<BreadcrumbSize>("md");
  const [separator, setSeparator] = useState<BreadcrumbSeparatorType>("chevron");

  return (
    <section
      style={{
        marginTop: 24,
        padding: 20,
        borderRadius: "var(--dewix-radius-lg)",
        background: "var(--dewix-color-surface)",
        border: "var(--dewix-border-width-thin) solid var(--dewix-color-border)"
      }}
    >
      <h2 style={{ marginTop: 0 }}>Breadcrumb Showcase</h2>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 16 }}>
        <Select
          label="Variant"
          value={variant}
          onChange={(v) => setVariant(v as BreadcrumbVariant)}
          options={[
            { label: "default", value: "default" },
            { label: "pills", value: "pills" },
            { label: "underline", value: "underline" },
            { label: "minimal", value: "minimal" }
          ]}
        />
        <Select
          label="Size"
          value={size}
          onChange={(v) => setSize(v as BreadcrumbSize)}
          options={[
            { label: "sm", value: "sm" },
            { label: "md", value: "md" },
            { label: "lg", value: "lg" }
          ]}
        />
        <Select
          label="Separator"
          value={separator}
          onChange={(v) => setSeparator(v as BreadcrumbSeparatorType)}
          options={[
            { label: "slash", value: "slash" },
            { label: "chevron", value: "chevron" },
            { label: "arrow", value: "arrow" },
            { label: "dot", value: "dot" },
            { label: "greater-than", value: "greater-than" }
          ]}
        />
      </div>

      <div style={{ display: "grid", gap: 16 }}>
        <Breadcrumb
          variant={variant}
          size={size}
          separator={separator}
          items={[
            { label: "Home", href: "#home", icon: <span>⌂</span> },
            { label: "Products", href: "#products" },
            { label: "Archive (Disabled)", href: "#archive", disabled: true },
            {
              label: "Phones",
              children: [
                { label: "Smartphones", onClick: () => {} },
                { label: "Accessories", onClick: () => {} }
              ]
            }
          ]}
        />

        <Breadcrumb
          maxItems={3}
          itemsBeforeCollapse={1}
          itemsAfterCollapse={1}
          variant="pills"
          items={[
            { label: "Workspace", href: "#ws" },
            { label: "Organization", href: "#org" },
            { label: "Teams", href: "#teams" },
            { label: "Engineering", href: "#eng" },
            { label: "Settings" }
          ]}
        />

        <Breadcrumb
          background="var(--dewix-color-background)"
          borderColor="var(--dewix-color-border)"
          borderWidth="1px"
          radius="10px"
          padding="10px 14px"
          separator="›"
          items={[
            { label: "Home", href: "#root" },
            { label: "Page Header", current: true }
          ]}
        />
      </div>
    </section>
  );
}

function SeparatorShowcaseSection() {
  return (
    <section
      style={{
        marginTop: 24,
        padding: 20,
        borderRadius: "var(--dewix-radius-lg)",
        background: "var(--dewix-color-surface)",
        border: "var(--dewix-border-width-thin) solid var(--dewix-color-border)"
      }}
    >
      <h2 style={{ marginTop: 0 }}>Separator Showcase</h2>

      <h3>All Five Variants &amp; Custom Colors/Thickness</h3>
      <div style={{ display: "grid", gap: 14, marginBottom: 20 }}>
        <Separator variant="solid" />
        <Separator variant="dashed" borderColor="#7c3aed" thickness="2px" />
        <Separator variant="dotted" borderColor="#059669" thickness="2px" />
        <Separator variant="double" />
        <Separator variant="gradient" color="#0284c7" thickness="2px" />
      </div>

      <h3>Labels &amp; Icons</h3>
      <div style={{ display: "grid", gap: 14, marginBottom: 20 }}>
        <Separator label="Start Label" labelPosition="start" />
        <Separator label="OR" labelPosition="center" variant="dashed" icon={<span>✦</span>} />
        <Separator label="End Label" labelPosition="end" variant="dotted" />
      </div>

      <h3>Inset &amp; Flex Layouts (Horizontal &amp; Vertical)</h3>
      <div
        style={{
          padding: 16,
          borderRadius: "var(--dewix-radius-md)",
          border: "var(--dewix-border-width-thin) solid var(--dewix-color-border)",
          background: "var(--dewix-color-background)"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
          <span>Profile</span>
          <Separator orientation="vertical" decorative={false} />
          <span>Billing</span>
          <Separator orientation="vertical" variant="dashed" decorative={false} />
          <span>Security</span>
        </div>
        <Separator inset spacing="12px 0" />
        <p style={{ margin: 0, fontSize: 13, color: "var(--dewix-color-text-muted)" }}>
          Card body separated with an inset horizontal divider.
        </p>
      </div>
    </section>
  );
}

function SpinnerShowcaseSection() {
  const [overlayOpen, setOverlayOpen] = useState(false);

  return (
    <section
      style={{
        marginTop: 24,
        padding: 20,
        borderRadius: "var(--dewix-radius-lg)",
        background: "var(--dewix-color-surface)",
        border: "var(--dewix-border-width-thin) solid var(--dewix-color-border)"
      }}
    >
      <h2 style={{ marginTop: 0 }}>Spinner Showcase</h2>

      <h3>All Seven Variants</h3>
      <div style={{ display: "flex", gap: 24, flexWrap: "wrap", alignItems: "center", marginBottom: 16 }}>
        <Spinner variant="circular" label="circular" />
        <Spinner variant="dots" label="dots" />
        <Spinner variant="bars" label="bars" />
        <Spinner variant="ring" label="ring" />
        <Spinner variant="dual-ring" label="dual-ring" />
        <Spinner variant="pulse" label="pulse" />
        <Spinner variant="orbit" label="orbit" />
      </div>

      <h3>Sizes, Custom Colors &amp; Speeds</h3>
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap", alignItems: "center", marginBottom: 16 }}>
        <Spinner size="xs" />
        <Spinner size="sm" />
        <Spinner size="md" />
        <Spinner size="lg" color="#7c3aed" />
        <Spinner size="xl" color="#059669" thickness={5} />
        <Spinner variant="ring" size={44} thickness={4} color="#dc2626" speed="1.2s" />
        <Button variant="outline">
          <Spinner size="xs" />
          <span>Syncing...</span>
        </Button>
      </div>

      <h3>Label Positions</h3>
      <div style={{ display: "flex", gap: 28, flexWrap: "wrap", alignItems: "center", marginBottom: 16 }}>
        <Spinner label="Top" labelPosition="top" />
        <Spinner label="Bottom" labelPosition="bottom" />
        <Spinner label="Left" labelPosition="left" />
        <Spinner label="Right" labelPosition="right" />
      </div>

      <h3>SpinnerOverlay</h3>
      <div style={{ marginBottom: 8 }}>
        <Button size="sm" variant="primary" onClick={() => setOverlayOpen((o) => !o)}>
          {overlayOpen ? "Hide Overlay" : "Show Overlay"}
        </Button>
      </div>
      <div
        style={{
          position: "relative",
          height: 140,
          padding: 16,
          borderRadius: "var(--dewix-radius-md)",
          border: "var(--dewix-border-width-thin) solid var(--dewix-color-border)",
          background: "var(--dewix-color-background)"
        }}
      >
        <p style={{ margin: 0 }}>Container content underneath the SpinnerOverlay.</p>
        <SpinnerOverlay open={overlayOpen} blur backdropOpacity={0.25}>
          <Spinner variant="dual-ring" size="lg" color="#7c3aed" label="Loading content..." />
        </SpinnerOverlay>
      </div>
    </section>
  );
}

function SkeletonShowcaseSection() {
  const [animation, setAnimation] = useState<SkeletonAnimation>("pulse");

  return (
    <section
      style={{
        marginTop: 24,
        padding: 20,
        borderRadius: "var(--dewix-radius-lg)",
        background: "var(--dewix-color-surface)",
        border: "var(--dewix-border-width-thin) solid var(--dewix-color-border)"
      }}
    >
      <h2 style={{ marginTop: 0 }}>Skeleton Component Family Showcase</h2>

      <div style={{ maxWidth: 220, marginBottom: 16 }}>
        <Select
          label="Skeleton Animation"
          value={animation}
          onChange={(v) => setAnimation(v as SkeletonAnimation)}
          options={[
            { label: "pulse", value: "pulse" },
            { label: "wave", value: "wave" },
            { label: "none", value: "none" }
          ]}
        />
      </div>

      <h3>Base Variants &amp; Multi-Line Text</h3>
      <SkeletonGroup label="Loading base skeletons" animation={animation} gap={12}>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
          <Skeleton variant="avatar" width={48} height={48} />
          <Skeleton variant="circular" width={40} height={40} />
          <Skeleton variant="rectangular" width={120} height={48} />
          <Skeleton variant="rounded" width={120} height={48} background="#ddd6fe" />
        </div>
        <Skeleton variant="text" lines={3} lastLineWidth="60%" />
      </SkeletonGroup>

      <h3 style={{ marginTop: 20 }}>Compositions</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
        <CardSkeleton image title description footer actions animation={animation} />
        <ProductSkeleton previousPrice rating action animation={animation} />
        <ArticleSkeleton coverImage title subtitle author lines={3} animation={animation} />
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <ProfileSkeleton avatar title description metadata actions animation={animation} />
          <ListSkeleton count={3} leading="avatar" description trailing animation={animation} />
          <ChatSkeleton count={3} avatars timestamps animation={animation} />
        </div>
      </div>

      <h3 style={{ marginTop: 20 }}>Table &amp; Grid Skeletons</h3>
      <div style={{ display: "grid", gap: 16 }}>
        <TableSkeleton rows={4} columns={4} header checkbox actions striped animation={animation} />
        <GridSkeleton count={3} columns={3} variant="card" animation={animation} />
      </div>
    </section>
  );
}

function ProgressShowcaseSection() {
  const [value, setValue] = useState(65);
  const [appearance, setAppearance] = useState<ProgressAppearance>("default");
  const [size, setSize] = useState<ProgressSize>("md");
  const [indeterminate, setIndeterminate] = useState(false);

  return (
    <section
      style={{
        marginTop: 24,
        padding: 20,
        borderRadius: "var(--dewix-radius-lg)",
        background: "var(--dewix-color-surface)",
        border: "var(--dewix-border-width-thin) solid var(--dewix-color-border)"
      }}
    >
      <h2 style={{ marginTop: 0 }}>Progress Showcase</h2>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 16 }}>
        <Button size="sm" variant="outline" onClick={() => setValue((v) => Math.max(0, v - 15))}>
          -15%
        </Button>
        <Button size="sm" variant="outline" onClick={() => setValue((v) => Math.min(100, v + 15))}>
          +15%
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setValue(0)}>
          0%
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setValue(100)}>
          100%
        </Button>
        <Switch label="Indeterminate" checked={indeterminate} onChange={setIndeterminate} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 16 }}>
        <Select
          label="Appearance"
          value={appearance}
          onChange={(v) => setAppearance(v as ProgressAppearance)}
          options={[
            { label: "default", value: "default" },
            { label: "striped", value: "striped" },
            { label: "animated", value: "animated" },
            { label: "gradient", value: "gradient" }
          ]}
        />
        <Select
          label="Size"
          value={size}
          onChange={(v) => setSize(v as ProgressSize)}
          options={[
            { label: "xs", value: "xs" },
            { label: "sm", value: "sm" },
            { label: "md", value: "md" },
            { label: "lg", value: "lg" },
            { label: "xl", value: "xl" }
          ]}
        />
      </div>

      <div style={{ display: "grid", gap: 16, marginBottom: 20 }}>
        <Progress
          value={value}
          appearance={appearance}
          size={size}
          indeterminate={indeterminate}
          label="Interactive Linear Progress"
          showValue
        />
        <Progress
          value={85}
          label="Storage used"
          valueLabel="85 GB / 100 GB"
          color="#7c3aed"
          background="#ede9fe"
          height="12px"
          radius="12px"
        />
        <Progress
          value={55}
          appearance="animated"
          label="Animated Stripes + CSS Variables"
          showValue
          style={
            {
              "--my-progress-color": "#059669",
              "--my-track-color": "#d1fae5"
            } as React.CSSProperties
          }
          color="var(--my-progress-color)"
          background="var(--my-track-color)"
          height="14px"
        />
        <Progress
          value={78}
          appearance="gradient"
          gradient="linear-gradient(90deg, #7c3aed, #ec4899)"
          label="Custom Gradient"
          showValue
          height="10px"
        />
      </div>

      <h3>Circular Progress</h3>
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap", alignItems: "center" }}>
        <Progress variant="circular" value={value} size="sm" showValue />
        <Progress variant="circular" value={value} size="md" showValue />
        <Progress
          variant="circular"
          value={75}
          size={100}
          thickness={8}
          color="#7c3aed"
          background="#ede9fe"
          showValue
        />
        <Progress
          variant="circular"
          value={80}
          size={110}
          thickness={10}
          color="#059669"
          background="#d1fae5"
        >
          <span>80 GB</span>
        </Progress>
        <Progress variant="circular" indeterminate size="lg" color="#0284c7" />
      </div>

      <h3 style={{ marginTop: 20 }}>Presentation Layouts &amp; Positioning</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
        <Progress
          value={72}
          layout="card"
          title="Storage Usage"
          description="72 GB of 100 GB used"
          showValue
          color="#7c3aed"
          footer={<span style={{ fontSize: 12, color: "var(--dewix-color-text-muted)" }}>Resets in 12 days</span>}
        />
        <Progress
          value={64}
          layout="dashboard"
          variant="circular"
          size="lg"
          title="Monthly Quota"
          description="64% of API limit consumed"
          showValue
          color="#059669"
        />
        <Progress
          value={45}
          layout="popup"
          popupTitle="Uploading assets"
          popupDescription="4 of 9 files complete"
          dismissible
          onDismiss={() => {}}
          showValue
        />
        <Progress
          layout="stacked"
          title="Disk Breakdown"
          segments={[
            { value: 35, color: "#7c3aed", label: "Apps (35%)" },
            { value: 25, color: "#0284c7", label: "Media (25%)" },
            { value: 15, color: "#059669", label: "Docs (15%)" }
          ]}
        />
      </div>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center", marginTop: 16 }}>
        <Progress
          value={55}
          layout="inline"
          title="Inline"
          showValue
          valuePosition="end"
          width={180}
        />
        <Progress
          value={82}
          title="Syncing..."
          titlePosition="overlay"
          showValue
          valuePosition="center"
          width={260}
        />
      </div>
    </section>
  );
}

function ToastShowcaseControls({
  position,
  setPosition,
  animation,
  setAnimation,
  maxVisible,
  setMaxVisible
}: {
  position: ToastPosition;
  setPosition: (p: ToastPosition) => void;
  animation: ToastAnimation;
  setAnimation: (a: ToastAnimation) => void;
  maxVisible: number;
  setMaxVisible: (n: number) => void;
}) {
  const toast = useToast();
  const [declarativeOpen, setDeclarativeOpen] = useState(true);

  return (
    <section
      style={{
        marginTop: 24,
        padding: 20,
        borderRadius: "var(--dewix-radius-lg)",
        background: "var(--dewix-color-surface)",
        border: "var(--dewix-border-width-thin) solid var(--dewix-color-border)"
      }}
    >
      <h2 style={{ marginTop: 0 }}>Toast Showcase</h2>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 16 }}>
        <Select
          label="Toast Position"
          value={position}
          onChange={(v) => setPosition(v as ToastPosition)}
          options={[
            { label: "bottom-right", value: "bottom-right" },
            { label: "bottom-center", value: "bottom-center" },
            { label: "bottom-left", value: "bottom-left" },
            { label: "top-right", value: "top-right" },
            { label: "top-center", value: "top-center" },
            { label: "top-left", value: "top-left" }
          ]}
        />
        <Select
          label="Toast Animation"
          value={animation}
          onChange={(v) => setAnimation(v as ToastAnimation)}
          options={[
            { label: "slide", value: "slide" },
            { label: "fade", value: "fade" },
            { label: "scale", value: "scale" },
            { label: "none", value: "none" }
          ]}
        />
        <Select
          label="Max Visible"
          value={String(maxVisible)}
          onChange={(v) => setMaxVisible(Number(v))}
          options={[
            { label: "2", value: "2" },
            { label: "3", value: "3" },
            { label: "5", value: "5" }
          ]}
        />
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <Button size="sm" onClick={() => toast.show({ title: "Default notification", description: "Standard status message." })}>
          Default
        </Button>
        <Button size="sm" variant="primary" onClick={() => toast.success("Changes saved successfully")}>
          Success
        </Button>
        <Button size="sm" variant="danger" onClick={() => toast.error("Failed to sync workspace", { description: "Check your connection." })}>
          Error
        </Button>
        <Button size="sm" variant="outline" onClick={() => toast.warning("Storage is 90% full")}>
          Warning
        </Button>
        <Button size="sm" variant="secondary" onClick={() => toast.info("New version available", { duration: 8000 })}>
          Info (8s)
        </Button>
        <Button size="sm" variant="outline" onClick={() => toast.loading("Uploading assets...", { duration: 0 })}>
          Persistent Loading
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            toast.show({
              title: "File archived",
              description: "Moved to trash.",
              action: { label: "Undo", onClick: () => toast.info("Restored file") },
              secondaryAction: { label: "Dismiss", onClick: () => {} }
            })
          }
        >
          With Actions
        </Button>
        <Button
          size="sm"
          variant="primary"
          onClick={() => {
            const p = new Promise<string>((resolve) =>
              setTimeout(() => resolve("build-v2.zip"), 1200)
            );
            void toast.promise(p, {
              loading: "Deploying build...",
              success: (artifact) => `Deployed ${artifact}!`,
              error: "Deployment failed"
            });
          }}
        >
          Promise Toast
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            toast.info("Queued 1");
            toast.success("Queued 2");
            toast.warning("Queued 3");
            toast.info("Queued 4");
          }}
        >
          Spawn 4 (Test Queue)
        </Button>
        <Button size="sm" variant="ghost" onClick={() => toast.dismissAll()}>
          Dismiss All
        </Button>
      </div>

      <h3>Custom Toast Themes (Provider &amp; Per-Toast Overrides)</h3>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            toast.success("Purple Theme Override", {
              description: "Overrides provider theme for this toast only.",
              theme: purpleToastTheme,
              action: { label: "Action", onClick: () => {} }
            })
          }
        >
          Purple Override Toast
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            toast.info("Dark Theme Override", {
              description: "Dark card alongside light/purple siblings.",
              theme: darkTheme
            })
          }
        >
          Dark Override Toast
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            toast.show({
              title: "Default dewixTheme",
              description: "Explicitly styled with dewixTheme.",
              theme: dewixTheme
            })
          }
        >
          Default dewixTheme Toast
        </Button>
      </div>

      <h3>Declarative Standalone Toast</h3>
      <div style={{ display: "grid", gap: 10, maxWidth: 420 }}>
        {declarativeOpen ? (
          <Toast
            open={declarativeOpen}
            onOpenChange={setDeclarativeOpen}
            variant="success"
            title="Declarative Toast (Purple Theme)"
            description="Uses custom theme prop directly without ToastProvider."
            theme={purpleToastTheme}
          />
        ) : (
          <Button size="sm" variant="outline" onClick={() => setDeclarativeOpen(true)}>
            Re-open Declarative Toast
          </Button>
        )}
      </div>
    </section>
  );
}

function ToastShowcaseSection() {
  const [position, setPosition] = useState<ToastPosition>("bottom-right");
  const [animation, setAnimation] = useState<ToastAnimation>("slide");
  const [maxVisible, setMaxVisible] = useState(5);
  const [providerThemeKey, setProviderThemeKey] = useState<"inherit" | "purple" | "dark">("inherit");

  const providerTheme =
    providerThemeKey === "purple"
      ? purpleToastTheme
      : providerThemeKey === "dark"
        ? darkTheme
        : undefined;

  return (
    <ToastProvider
      position={position}
      animation={animation}
      maxVisible={maxVisible}
      theme={providerTheme}
    >
      <div style={{ marginTop: 24 }}>
        <div style={{ maxWidth: 240, marginBottom: 8 }}>
          <Select
            label="ToastProvider Theme"
            value={providerThemeKey}
            onChange={(v) => setProviderThemeKey(v as "inherit" | "purple" | "dark")}
            options={[
              { label: "Inherit Active Theme", value: "inherit" },
              { label: "Provider Purple Theme", value: "purple" },
              { label: "Provider Dark Theme", value: "dark" }
            ]}
          />
        </div>
      </div>
      <ToastShowcaseControls
        position={position}
        setPosition={setPosition}
        animation={animation}
        setAnimation={setAnimation}
        maxVisible={maxVisible}
        setMaxVisible={setMaxVisible}
      />
    </ToastProvider>
  );
}

function DatePickerShowcaseSection() {
  const [singleDate, setSingleDate] = useState<Date | null>(new Date(2025, 4, 15));
  const [range, setRange] = useState<DateRange | null>({
    start: new Date(2025, 4, 10),
    end: new Date(2025, 4, 18),
  });
  const [multiDates, setMultiDates] = useState<Date[]>([
    new Date(2025, 4, 5),
    new Date(2025, 4, 12),
    new Date(2025, 4, 20),
  ]);

  return (
    <div
      style={{
        display: "grid",
        gap: "1.25rem",
        padding: "1.25rem",
        borderRadius: "var(--dewix-radius-lg)",
        border: "1px solid var(--dewix-color-border)",
        background: "var(--dewix-color-surface)",
      }}
    >
      <div>
        <h2 style={{ margin: 0, fontSize: "1.125rem" }}>DatePicker</h2>
        <p
          style={{
            margin: "0.25rem 0 0",
            fontSize: "0.875rem",
            color: "var(--dewix-color-text-muted)",
          }}
        >
          Single, range, and multiple selection with Floating UI, keyboard navigation, and inline calendars.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "1rem",
        }}
      >
        <DatePicker
          label="Single Date (Controlled)"
          value={singleDate}
          onChange={setSingleDate}
          showMonthYearPickers
          helperText={
            singleDate ? `Selected: ${singleDate.toDateString()}` : "Pick a date"
          }
        />

        <DatePicker
          mode="range"
          label="Date Range (2 Months)"
          value={range}
          onChange={setRange}
          numberOfMonths={2}
          helperText={
            range?.start && range?.end
              ? `${range.start.toLocaleDateString()} - ${range.end.toLocaleDateString()}`
              : "Select start and end dates"
          }
        />

        <DatePicker
          mode="multiple"
          label="Multiple Dates"
          value={multiDates}
          onChange={setMultiDates}
          helperText={`${multiDates.length} date(s) selected`}
        />

        <DatePicker
          label="Manual Input + Bounds"
          allowManualInput
          minDate={new Date(2025, 0, 1)}
          maxDate={new Date(2025, 11, 31)}
          placeholder="YYYY-MM-DD"
          helperText="2025 only"
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1rem",
        }}
      >
        <DatePicker label="Bordered (sm)" variant="bordered" size="sm" />
        <DatePicker label="Filled (md)" variant="filled" size="md" />
        <DatePicker label="Minimal (lg)" variant="minimal" size="lg" />
        <DatePicker
          label="Custom Styled"
          radius="12px"
          borderColor="#7c3aed"
          color="#4c1d95"
        />
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
        <DatePicker
          inline
          label="Inline Calendar (Monday Start + Week Numbers)"
          firstDayOfWeek={1}
          showWeekNumbers
          defaultValue={new Date(2025, 4, 15)}
        />
      </div>
    </div>
  );
}

function TimePickerShowcaseSection() {
  const [controlled24, setControlled24] = useState<string | null>("14:30");
  const [controlled12, setControlled12] = useState<string | null>("09:15");
  const [withSeconds, setWithSeconds] = useState<string | null>("16:45:30");

  return (
    <div
      style={{
        display: "grid",
        gap: "1.25rem",
        padding: "1.25rem",
        borderRadius: "var(--dewix-radius-lg)",
        border: "1px solid var(--dewix-color-border)",
        background: "var(--dewix-color-surface)",
      }}
    >
      <div>
        <h2 style={{ margin: 0, fontSize: "1.125rem" }}>TimePicker</h2>
        <p
          style={{
            margin: "0.25rem 0 0",
            fontSize: "0.875rem",
            color: "var(--dewix-color-text-muted)",
          }}
        >
          12h/24h formats, optional seconds, step intervals, keyboard navigation, and inline mode.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1rem",
        }}
      >
        <TimePicker
          label="24-Hour (Controlled)"
          format="24h"
          value={controlled24}
          onChange={setControlled24}
          helperText={`Normalized value: ${controlled24 ?? "none"}`}
        />

        <TimePicker
          label="12-Hour AM/PM (Controlled)"
          format="12h"
          value={controlled12}
          onChange={setControlled12}
          helperText={`Normalized value: ${controlled12 ?? "none"}`}
        />

        <TimePicker
          label="With Seconds & Steps"
          format="24h"
          showSeconds
          hourStep={2}
          minuteStep={15}
          secondStep={15}
          value={withSeconds}
          onChange={setWithSeconds}
          helperText={`Normalized: ${withSeconds ?? "none"}`}
        />

        <TimePicker
          label="Uncontrolled (15m step)"
          format="12h"
          minuteStep={15}
          defaultValue="12:00"
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "1rem",
        }}
      >
        <TimePicker label="Bordered (sm)" variant="bordered" size="sm" defaultValue="08:00" />
        <TimePicker label="Filled (md)" variant="filled" size="md" defaultValue="13:30" />
        <TimePicker label="Minimal (lg)" variant="minimal" size="lg" defaultValue="18:45" />
        <TimePicker label="Disabled" disabled defaultValue="10:00" />
        <TimePicker label="Read Only" readOnly defaultValue="11:30" />
        <TimePicker
          label="Custom Styled"
          radius="12px"
          borderColor="#7c3aed"
          color="#4c1d95"
          defaultValue="20:15"
        />
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
        <TimePicker
          inline
          label="Inline TimePicker (12h + Seconds)"
          format="12h"
          showSeconds
          defaultValue="00:05:30"
        />
      </div>
    </div>
  );
}

function FormShowcaseSection() {
  const formRef = useRef<FormRef<Record<string, unknown>>>(null);
  const [submittedData, setSubmittedData] = useState<string | null>(null);
  const [formLayout, setFormLayout] = useState<"vertical" | "horizontal">("vertical");

  return (
    <div
      style={{
        display: "grid",
        gap: "1.25rem",
        padding: "1.25rem",
        borderRadius: "var(--dewix-radius-lg)",
        border: "1px solid var(--dewix-color-border)",
        background: "var(--dewix-color-surface)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "1.125rem" }}>Form</h2>
          <p
            style={{
              margin: "0.25rem 0 0",
              fontSize: "0.875rem",
              color: "var(--dewix-color-text-muted)",
            }}
          >
            Composable form with sync/async validation, DEWIX control integration, server errors, and accessibility.
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <Button
            size="sm"
            variant={formLayout === "vertical" ? "primary" : "outline"}
            onClick={() => setFormLayout("vertical")}
          >
            Vertical
          </Button>
          <Button
            size="sm"
            variant={formLayout === "horizontal" ? "primary" : "outline"}
            onClick={() => setFormLayout("horizontal")}
          >
            Horizontal
          </Button>
        </div>
      </div>

      <Form
        ref={formRef}
        layout={formLayout}
        mode="onBlur"
        padding="1rem"
        radius="10px"
        background="var(--dewix-color-background)"
        initialValues={{
          name: "",
          email: "",
          username: "",
          password: "",
          confirmPassword: "",
          role: "dev",
          bio: "",
          startTime: "09:00",
          newsletter: true,
          terms: false,
        }}
        onSubmit={async (values) => {
          await new Promise((r) => setTimeout(r, 600));
          setSubmittedData(JSON.stringify(values, null, 2));
        }}
        fields={[
          {
            name: "name",
            label: "Full Name",
            component: Input,
            componentProps: { placeholder: "Jane Doe" },
            rules: { required: "Name is required" },
          },
          {
            name: "email",
            label: "Email",
            component: Input,
            componentProps: { placeholder: "jane@dewix.dev" },
            rules: {
              required: "Email is required",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Enter a valid email address",
              },
            },
          },
          {
            name: "username",
            label: "Username",
            description: "Async availability check on blur.",
            component: Input,
            componentProps: { placeholder: "Try 'admin' for async error" },
            rules: {
              required: "Username is required",
              validate: async (v) => {
                await new Promise((r) => setTimeout(r, 250));
                return v === "admin" ? "Username 'admin' is reserved" : true;
              },
            },
          },
          {
            name: "password",
            label: "Password",
            component: Input,
            componentProps: { type: "password", placeholder: "••••••" },
            rules: { required: "Password is required", minLength: { value: 6, message: "Min 6 characters" } },
          },
          {
            name: "confirmPassword",
            label: "Confirm Password",
            component: Input,
            componentProps: { type: "password", placeholder: "••••••" },
            rules: {
              required: "Please confirm your password",
              validate: (val, all) =>
                val === all.password || "Passwords do not match",
            },
          },
          {
            name: "role",
            label: "Role",
            component: Select,
            componentProps: {
              options: [
                { label: "Developer", value: "dev" },
                { label: "Designer", value: "des" },
                { label: "Product Manager", value: "pm" },
              ],
            },
          },
          {
            name: "startTime",
            label: "Preferred Start Time",
            component: TimePicker,
            componentProps: { format: "12h" },
          },
          {
            name: "bio",
            label: "Bio",
            component: Textarea,
            componentProps: { placeholder: "Tell us about yourself..." },
          },
          {
            name: "newsletter",
            component: Switch,
            componentProps: { label: "Subscribe to product updates" },
          },
          {
            name: "terms",
            component: Choice,
            componentProps: { type: "checkbox", label: "I agree to the Terms & Conditions" },
            rules: { required: "You must accept the terms" },
          },
        ]}
        actions={
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <Button type="submit" variant="primary">
              Create Account
            </Button>
            <Button type="reset" variant="outline">
              Reset
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() =>
                formRef.current?.setError("email", "Server: Email is already registered")
              }
            >
              Simulate Server Error
            </Button>
          </div>
        }
      />

      {submittedData && (
        <pre
          style={{
            margin: 0,
            padding: "0.75rem",
            borderRadius: "var(--dewix-radius-md)",
            background: "var(--dewix-color-background)",
            fontSize: "0.75rem",
            overflowX: "auto",
          }}
        >
          {submittedData}
        </pre>
      )}
    </div>
  );
}

function FileUploadShowcaseSection() {
  const [multiFiles, setMultiFiles] = useState<File[]>([]);
  const [uploadStates, setUploadStates] = useState<
    Record<string, FileUploadItemState>
  >({});

  const simulateUpload = (files: File[]) => {
    setMultiFiles(files);
    const nextStates: Record<string, FileUploadItemState> = {};
    for (const f of files) {
      nextStates[f.name] = { status: "uploading", progress: 45 };
    }
    setUploadStates(nextStates);
    setTimeout(() => {
      setUploadStates((prev) => {
        const done: Record<string, FileUploadItemState> = {};
        for (const [k, v] of Object.entries(prev)) {
          done[k] =
            v.status === "uploading"
              ? { status: "success", progress: 100 }
              : v;
        }
        return done;
      });
    }, 900);
  };

  return (
    <div
      style={{
        display: "grid",
        gap: "1.25rem",
        padding: "1.25rem",
        borderRadius: "var(--dewix-radius-lg)",
        border: "1px solid var(--dewix-color-border)",
        background: "var(--dewix-color-surface)",
      }}
    >
      <div>
        <h2 style={{ margin: 0, fontSize: "1.125rem" }}>FileUpload</h2>
        <p
          style={{
            margin: "0.25rem 0 0",
            fontSize: "0.875rem",
            color: "var(--dewix-color-text-muted)",
          }}
        >
          Drag-and-drop, image/PDF previews, type & size validation, variants, and external upload progress.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "1rem",
        }}
      >
        <FileUpload
          label="Single File (PDF or Image, max 2 MB)"
          accept="image/*,.pdf"
          maxSize={2 * 1024 * 1024}
          description="Accepted: PNG, JPG, PDF up to 2 MB"
        />

        <FileUpload
          label="Multiple Files + Simulated Progress"
          multiple
          maxFiles={4}
          value={multiFiles}
          uploadStates={uploadStates}
          onChange={simulateUpload}
          onCancel={(file) =>
            setUploadStates((prev) => ({
              ...prev,
              [file.name]: { status: "error", error: "Cancelled" },
            }))
          }
          onRetry={(file) => simulateUpload(multiFiles.includes(file) ? multiFiles : [...multiFiles, file])}
          description="Up to 4 files with mock progress"
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1rem",
          alignItems: "start",
        }}
      >
        <FileUpload
          label="Compact Variant"
          variant="compact"
          size="sm"
          description="Compact inline dropzone"
        />

        <FileUpload
          label="Button Variant"
          variant="button"
          browseLabel="Choose Document"
          description="No dropzone area"
        />

        <FileUpload
          label="Avatar Variant"
          variant="avatar"
          accept="image/*"
          size="md"
        />

        <FileUpload
          label="Disabled + Error"
          disabled
          error="Uploads are currently disabled"
        />
      </div>
    </div>
  );
}

function ComboboxShowcaseSection() {
  const [singleVal, setSingleVal] = useState<string | null>("react");
  const [multiVal, setMultiVal] = useState<string[]>(["react", "ts"]);
  const [creatableOptions, setCreatableOptions] = useState<ComboboxOption[]>([
    { label: "React", value: "react", description: "UI component library" },
    { label: "TypeScript", value: "ts", description: "Typed JavaScript" },
    { label: "Vue", value: "vue", description: "Progressive framework" },
    { label: "Angular", value: "angular", disabled: true, description: "Disabled option" },
    { label: "Svelte", value: "svelte", description: "Compiled UI framework" },
  ]);

  const [asyncQuery, setAsyncQuery] = useState("");
  const [asyncLoading, setAsyncLoading] = useState(false);
  const [asyncOptions, setAsyncOptions] = useState<ComboboxOption[]>([
    { label: "Tokyo", value: "tokyo" },
    { label: "London", value: "london" },
    { label: "New York", value: "nyc" },
  ]);

  const handleAsyncInput = (q: string) => {
    setAsyncQuery(q);
    setAsyncLoading(true);
    setTimeout(() => {
      const all: ComboboxOption[] = [
        { label: "Tokyo", value: "tokyo" },
        { label: "London", value: "london" },
        { label: "New York", value: "nyc" },
        { label: "Paris", value: "paris" },
        { label: "Berlin", value: "berlin" },
        { label: "San Francisco", value: "sf" },
      ];
      setAsyncOptions(
        q.trim()
          ? all.filter((c) => c.label.toLowerCase().includes(q.toLowerCase()))
          : all
      );
      setAsyncLoading(false);
    }, 300);
  };

  return (
    <div
      style={{
        display: "grid",
        gap: "1.25rem",
        padding: "1.25rem",
        borderRadius: "var(--dewix-radius-lg)",
        border: "1px solid var(--dewix-color-border)",
        background: "var(--dewix-color-surface)",
      }}
    >
      <div>
        <h2 style={{ margin: 0, fontSize: "1.125rem" }}>Combobox</h2>
        <p
          style={{
            margin: "0.25rem 0 0",
            fontSize: "0.875rem",
            color: "var(--dewix-color-text-muted)",
          }}
        >
          Searchable single & multiple selection, creatable options, async search, and keyboard navigation.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: "1rem",
        }}
      >
        <Combobox
          label="Single Selection (with Descriptions)"
          options={creatableOptions}
          value={singleVal}
          onChange={(v) => setSingleVal(v)}
          deselectable
          placeholder="Search frameworks..."
        />

        <Combobox
          multiple
          creatable
          label="Multiple + Creatable"
          options={creatableOptions}
          value={multiVal}
          onChange={(vals) => setMultiVal(vals)}
          onCreateOption={(labelText) => {
            const val = labelText.toLowerCase().replace(/\s+/g, "-");
            setCreatableOptions((prev) => [
              ...prev,
              { label: labelText, value: val },
            ]);
            setMultiVal((prev) => [...prev, val]);
          }}
          placeholder="Add or create skills..."
        />

        <Combobox
          label="Async External Search"
          options={asyncOptions}
          inputValue={asyncQuery}
          onInputChange={handleAsyncInput}
          filterOption={false}
          loading={asyncLoading}
          loadingContent="Searching cities..."
          emptyMessage="No matching cities"
          placeholder="Type a city name..."
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1rem",
        }}
      >
        <Combobox label="Bordered (sm)" variant="bordered" size="sm" options={creatableOptions} />
        <Combobox label="Filled (md)" variant="filled" size="md" options={creatableOptions} />
        <Combobox label="Minimal (lg)" variant="minimal" size="lg" options={creatableOptions} />
        <Combobox
          label="Custom Styled"
          options={creatableOptions}
          radius="12px"
          borderColor="#7c3aed"
          color="#4c1d95"
        />
      </div>
    </div>
  );
}

function AutocompleteShowcaseSection() {
  const [city, setCity] = useState("");
  const [restricted, setRestricted] = useState("");
  const [asyncQuery, setAsyncQuery] = useState("");
  const [asyncLoading, setAsyncLoading] = useState(false);
  const [asyncResults, setAsyncResults] = useState<AutocompleteSuggestionItem[]>([]);

  const structured: AutocompleteSuggestionItem[] = [
    { label: "React", value: "react", description: "UI component library" },
    { label: "Vue", value: "vue", description: "Progressive framework" },
    { label: "Angular", value: "angular", disabled: true, description: "Disabled" },
    { label: "Svelte", value: "svelte", description: "Compiler-based UI" },
  ];

  const handleAsyncSearch = (q: string) => {
    setAsyncQuery(q);
    if (!q.trim()) {
      setAsyncResults([]);
      setAsyncLoading(false);
      return;
    }
    setAsyncLoading(true);
    setTimeout(() => {
      const pool: AutocompleteSuggestionItem[] = [
        { label: "Chennai", value: "chennai", description: "Tamil Nadu" },
        { label: "Bangalore", value: "bangalore", description: "Karnataka" },
        { label: "Hyderabad", value: "hyderabad", description: "Telangana" },
        { label: "Mumbai", value: "mumbai", description: "Maharashtra" },
        { label: "Delhi", value: "delhi", description: "NCR" },
      ];
      setAsyncResults(
        pool.filter((p) => p.label.toLowerCase().includes(q.toLowerCase()))
      );
      setAsyncLoading(false);
    }, 300);
  };

  return (
    <div
      style={{
        display: "grid",
        gap: "1.25rem",
        padding: "1.25rem",
        borderRadius: "var(--dewix-radius-lg)",
        border: "1px solid var(--dewix-color-border)",
        background: "var(--dewix-color-surface)",
      }}
    >
      <div>
        <h2 style={{ margin: 0, fontSize: "1.125rem" }}>Autocomplete</h2>
        <p
          style={{
            margin: "0.25rem 0 0",
            fontSize: "0.875rem",
            color: "var(--dewix-color-text-muted)",
          }}
        >
          Free-text entry, prefix/contains matching, recent suggestions, restricted selection, and async search.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "1rem",
        }}
      >
        <Autocomplete
          label="Free Text + Recent Suggestions"
          value={city}
          onChange={(v) => setCity(v)}
          suggestions={["Chennai", "Bangalore", "Hyderabad", "Mumbai", "Pune"]}
          recentSuggestions={["Chennai", "Mumbai"]}
          placeholder="Search or enter a city..."
          helperText={`Current value: ${city || "empty"}`}
        />

        <Autocomplete
          label="Prefix Match + Restricted"
          value={restricted}
          onChange={(v) => setRestricted(v)}
          suggestions={structured}
          matchMode="startsWith"
          restrictToSuggestions
          selectOnBlur
          placeholder="Starts with..."
          helperText={`Selected: ${restricted || "none"}`}
        />

        <Autocomplete
          label="Async Suggestions (minLength=2)"
          inputValue={asyncQuery}
          onInputChange={handleAsyncSearch}
          suggestions={asyncResults}
          matchMode="none"
          minLength={2}
          loading={asyncLoading}
          loadingContent="Searching cities..."
          emptyMessage="No cities found"
          placeholder="Type at least 2 chars..."
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1rem",
        }}
      >
        <Autocomplete label="Bordered (sm)" variant="bordered" size="sm" suggestions={structured} />
        <Autocomplete label="Filled (md)" variant="filled" size="md" suggestions={structured} />
        <Autocomplete label="Minimal (lg)" variant="minimal" size="lg" suggestions={structured} />
        <Autocomplete
          label="Custom Styled"
          suggestions={structured}
          radius="12px"
          borderColor="#7c3aed"
          color="#4c1d95"
        />
      </div>
    </div>
  );
}

function NumberInputShowcaseSection() {
  const [qty, setQty] = useState<number | null>(5);
  const [price, setPrice] = useState<number | null>(1250.5);

  return (
    <div
      style={{
        display: "grid",
        gap: "1.25rem",
        padding: "1.25rem",
        borderRadius: "var(--dewix-radius-lg)",
        border: "1px solid var(--dewix-color-border)",
        background: "var(--dewix-color-surface)",
      }}
    >
      <div>
        <h2 style={{ margin: 0, fontSize: "1.125rem" }}>NumberInput</h2>
        <p
          style={{
            margin: "0.25rem 0 0",
            fontSize: "0.875rem",
            color: "var(--dewix-color-text-muted)",
          }}
        >
          Spinbutton controls, decimal precision, thousand separators, bounds clamping, and keyboard stepping.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1rem",
        }}
      >
        <NumberInput
          label="Quantity (0-20)"
          value={qty}
          onChange={setQty}
          min={0}
          max={20}
          step={1}
          helperText={`Value: ${qty ?? "null"}`}
        />

        <NumberInput
          label="Price (Precision + Separators)"
          value={price}
          onChange={setPrice}
          prefix="$"
          unit="USD"
          precision={2}
          thousandSeparator
          step={10.5}
          controlsPlacement="sides"
        />

        <NumberInput
          label="Decimal Step (0.1)"
          defaultValue={0.1}
          step={0.1}
          min={0}
          max={5}
          controlsPlacement="right"
        />

        <NumberInput
          label="Wrapped (0-5)"
          defaultValue={0}
          min={0}
          max={5}
          wrap
          controlsPlacement="left"
          helperText="Wraps from 0 to 5"
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "1rem",
        }}
      >
        <NumberInput label="Bordered (sm)" variant="bordered" size="sm" defaultValue={10} />
        <NumberInput label="Filled (md)" variant="filled" size="md" defaultValue={25} />
        <NumberInput label="Minimal (lg)" variant="minimal" size="lg" defaultValue={50} />
        <NumberInput
          label="Custom Styled"
          defaultValue={99}
          unit="px"
          radius="12px"
          borderColor="#7c3aed"
          color="#4c1d95"
        />
      </div>
    </div>
  );
}

function SliderShowcaseSection() {
  const [singleVal, setSingleVal] = useState(40);
  const [rangeVal, setRangeVal] = useState<[number, number]>([20, 75]);

  return (
    <div
      style={{
        display: "grid",
        gap: "1.25rem",
        padding: "1.25rem",
        borderRadius: "var(--dewix-radius-lg)",
        border: "1px solid var(--dewix-color-border)",
        background: "var(--dewix-color-surface)",
      }}
    >
      <div>
        <h2 style={{ margin: 0, fontSize: "1.125rem" }}>Slider</h2>
        <p
          style={{
            margin: "0.25rem 0 0",
            fontSize: "0.875rem",
            color: "var(--dewix-color-text-muted)",
          }}
        >
          Single & range sliders, marks, tooltips, vertical orientation, RTL, and custom track styling.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "1.5rem",
        }}
      >
        <Slider
          label={`Volume (${singleVal}%)`}
          value={singleVal}
          onChange={setSingleVal}
          formatValue={(v) => `${v}%`}
          tooltip="always"
          showMinMax
        />

        <Slider
          range
          label={`Price Range ($${rangeVal[0]} – $${rangeVal[1]})`}
          value={rangeVal}
          onChange={setRangeVal}
          min={0}
          max={100}
          step={5}
          minDistance={10}
          formatValue={(v) => `$${v}`}
          tooltip="auto"
        />

        <Slider
          label="Marks & Ticks"
          defaultValue={50}
          step={25}
          showTicks
          marks={[
            { value: 0, label: "0%" },
            { value: 25, label: "25%" },
            { value: 50, label: "50%" },
            { value: 75, label: "75%" },
            { value: 100, label: "100%" },
          ]}
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1.25rem",
          alignItems: "start",
        }}
      >
        <Slider label="Soft Variant (sm)" variant="soft" size="sm" defaultValue={60} />
        <Slider label="Outlined Variant (lg)" variant="outlined" size="lg" defaultValue={35} />
        <Slider
          label="Custom Track & Thumb"
          defaultValue={70}
          activeTrackColor="#7c3aed"
          thumbColor="#7c3aed"
          trackThickness="8px"
        />
        <Slider label="RTL Slider" dir="rtl" defaultValue={30} showMinMax />
        <Slider label="Disabled" disabled defaultValue={50} />
      </div>

      <div style={{ display: "flex", gap: "2.5rem", alignItems: "center" }}>
        <Slider
          label="Vertical"
          orientation="vertical"
          defaultValue={65}
          tooltip="always"
        />
        <Slider
          range
          label="Vertical Range"
          orientation="vertical"
          defaultValue={[25, 80]}
          minDistance={10}
        />
      </div>
    </div>
  );
}

function OTPInputShowcaseSection() {
  const [otp, setOtp] = useState("");
  const [completedOtp, setCompletedOtp] = useState<string | null>(null);

  return (
    <div
      style={{
        display: "grid",
        gap: "1.25rem",
        padding: "1.25rem",
        borderRadius: "var(--dewix-radius-lg)",
        border: "1px solid var(--dewix-color-border)",
        background: "var(--dewix-color-surface)",
      }}
    >
      <div>
        <h2 style={{ margin: 0, fontSize: "1.125rem" }}>OTPInput</h2>
        <p
          style={{
            margin: "0.25rem 0 0",
            fontSize: "0.875rem",
            color: "var(--dewix-color-text-muted)",
          }}
        >
          Six-digit & alphanumeric OTP, paste distribution, masking, variants, and completion callbacks.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "1.25rem",
        }}
      >
        <OTPInput
          label="6-Digit Verification Code"
          value={otp}
          onChange={setOtp}
          onComplete={(val) => setCompletedOtp(val)}
          helperText={
            completedOtp
              ? `Completed: ${completedOtp}`
              : "Type or paste a 6-digit code (e.g. 123456)"
          }
        />

        <OTPInput
          label="Alphanumeric (4 chars, Masked)"
          length={4}
          type="alphanumeric"
          mask
          variant="filled"
          placeholder="•"
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1.25rem",
        }}
      >
        <OTPInput label="Underlined (sm)" length={4} variant="underlined" size="sm" />
        <OTPInput label="Error State" length={4} error="Invalid verification code" defaultValue="12" />
        <OTPInput label="Read-Only" length={4} readOnly defaultValue="4829" />
        <OTPInput
          label="Custom Styled (lg)"
          length={4}
          size="lg"
          radius="12px"
          borderColor="#7c3aed"
          color="#4c1d95"
        />
      </div>
    </div>
  );
}

function RatingShowcaseSection() {
  const [ratingVal, setRatingVal] = useState(3.5);
  const [hoverVal, setHoverVal] = useState<number | null>(null);

  return (
    <div
      style={{
        display: "grid",
        gap: "1.25rem",
        padding: "1.25rem",
        borderRadius: "var(--dewix-radius-lg)",
        border: "1px solid var(--dewix-color-border)",
        background: "var(--dewix-color-surface)",
      }}
    >
      <div>
        <h2 style={{ margin: 0, fontSize: "1.125rem" }}>Rating</h2>
        <p
          style={{
            margin: "0.25rem 0 0",
            fontSize: "0.875rem",
            color: "var(--dewix-color-text-muted)",
          }}
        >
          Star, heart, circle, and numeric variants with half/quarter precision, hover previews, and counts.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1.25rem",
        }}
      >
        <Rating
          label="Half Precision + Clearable"
          precision="half"
          allowClear
          value={ratingVal}
          onChange={setRatingVal}
          onHoverChange={setHoverVal}
          showValue
          showCount
          count={128}
          helperText={`Hover: ${hoverVal ?? "none"}`}
        />

        <Rating
          label="Quarter Precision"
          precision="quarter"
          defaultValue={3.75}
          showValue
        />

        <Rating
          label="Heart Variant (lg)"
          variant="heart"
          size="lg"
          defaultValue={4}
        />

        <Rating
          label="Circle Variant (sm)"
          variant="circle"
          size="sm"
          activeColor="#059669"
          defaultValue={3}
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1.25rem",
        }}
      >
        <Rating label="Numeric Variant (1-5)" variant="numeric" defaultValue={4} />
        <Rating label="Read-Only (4.5)" readOnly precision="half" defaultValue={4.5} showValue />
        <Rating label="Disabled" disabled defaultValue={2} />
        <Rating
          label="Custom Styled"
          defaultValue={4}
          activeColor="#7c3aed"
          padding="8px"
          radius="8px"
          background="var(--dewix-color-background)"
        />
      </div>
    </div>
  );
}

function ColorPickerShowcaseSection() {
  const [hexColor, setHexColor] = useState("#2563eb");
  const [rgbaColor, setRgbaColor] = useState("rgba(124, 58, 237, 0.85)");
  const [hslColor, setHslColor] = useState("hsl(160, 84%, 39%)");

  return (
    <div
      style={{
        display: "grid",
        gap: "1.25rem",
        padding: "1.25rem",
        borderRadius: "var(--dewix-radius-lg)",
        border: "1px solid var(--dewix-color-border)",
        background: "var(--dewix-color-surface)",
      }}
    >
      <div>
        <h2 style={{ margin: 0, fontSize: "1.125rem" }}>ColorPicker</h2>
        <p
          style={{
            margin: "0.25rem 0 0",
            fontSize: "0.875rem",
            color: "var(--dewix-color-text-muted)",
          }}
        >
          HEX, RGB(A), and HSL(A) formats, saturation/hue/alpha sliders, presets, and clear/reset actions.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1.25rem",
        }}
      >
        <ColorPicker
          label="HEX (Controlled + Clearable)"
          format="hex"
          clearable
          value={hexColor}
          onChange={setHexColor}
          helperText={`Selected: ${hexColor || "none"}`}
        />

        <ColorPicker
          label="RGBA (Alpha Enabled)"
          format="rgba"
          value={rgbaColor}
          onChange={setRgbaColor}
        />

        <ColorPicker
          label="HSL (No Alpha)"
          format="hsl"
          showAlpha={false}
          value={hslColor}
          onChange={setHslColor}
        />

        <ColorPicker
          label="Presets Only"
          allowCustom={false}
          presets={["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#ec4899"]}
          defaultValue="#10b981"
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "1.25rem",
        }}
      >
        <ColorPicker label="Outline (sm)" variant="outline" size="sm" />
        <ColorPicker label="Filled (md)" variant="filled" size="md" />
        <ColorPicker label="Minimal (lg)" variant="minimal" size="lg" />
        <ColorPicker label="Disabled" disabled defaultValue="#6b7280" />
        <ColorPicker
          label="Custom Styled"
          radius="12px"
          borderColor="#7c3aed"
          defaultValue="#7c3aed"
        />
      </div>
    </div>
  );
}

function NavbarShowcaseSection() {
  const [activeNav, setActiveNav] = useState("overview");
  const [lastNavEvent, setLastNavEvent] = useState("None");
  const [mobileOpen, setMobileOpen] = useState(false);

  const brandLogo = (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: 28,
        height: 28,
        borderRadius: 8,
        background: "var(--dewix-color-primary)",
        color: "var(--dewix-color-primary-foreground)",
        fontWeight: 700,
        fontSize: 14,
      }}
    >
      D
    </span>
  );

  return (
    <div
      style={{
        display: "grid",
        gap: "1.25rem",
        padding: "1.25rem",
        borderRadius: "var(--dewix-radius-lg)",
        border: "1px solid var(--dewix-color-border)",
        background: "var(--dewix-color-surface)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "1.125rem" }}>Navbar</h2>
          <p
            style={{
              margin: "0.25rem 0 0",
              fontSize: "0.875rem",
              color: "var(--dewix-color-text-muted)",
            }}
          >
            12 interactive Navbar variations: minimal, brand, dropdowns, nested menus, avatar profile, actions, floating, transparent, and responsive.
          </p>
        </div>
        <Badge variant="soft" colorScheme="info">
          Last event: {lastNavEvent}
        </Badge>
      </div>

      <div style={{ display: "grid", gap: "1rem" }}>
        <div>
          <div style={{ fontSize: "0.75rem", fontWeight: 600, marginBottom: "0.35rem" }}>1. Minimal Navbar</div>
          <Navbar variant="minimal" brand={{ name: "Minimal" }} items={[{ id: "docs", label: "Docs" }, { id: "blog", label: "Blog" }]} />
        </div>

        <div>
          <div style={{ fontSize: "0.75rem", fontWeight: 600, marginBottom: "0.35rem" }}>2. Brand & Logo</div>
          <Navbar
            variant="bordered"
            brand={{ name: "DEWIX UI", subtitle: "Design System", logo: brandLogo, href: "#top" }}
            items={[{ id: "components", label: "Components" }, { id: "themes", label: "Themes" }]}
          />
        </div>

        <div>
          <div style={{ fontSize: "0.75rem", fontWeight: 600, marginBottom: "0.35rem" }}>3. Simple Navigation (Controlled Active)</div>
          <Navbar
            activeItem={activeNav}
            onActiveChange={(k) => {
              setActiveNav(k);
              setLastNavEvent(`Active: ${k}`);
            }}
            brand={{ name: "Workspace" }}
            items={[
              { id: "overview", label: "Overview" },
              { id: "analytics", label: "Analytics", badge: <Badge size="sm" colorScheme="primary">New</Badge> },
              { id: "billing", label: "Billing", disabled: true },
            ]}
          />
        </div>

        <div>
          <div style={{ fontSize: "0.75rem", fontWeight: 600, marginBottom: "0.35rem" }}>4. Dropdown Menus</div>
          <Navbar
            brand={{ name: "Platform", logo: brandLogo }}
            items={[
              {
                id: "products",
                label: "Products",
                children: [
                  { id: "ui", label: "DEWIX UI", description: "Accessible React primitives", onClick: () => setLastNavEvent("DEWIX UI") },
                  { id: "theme", label: "DEWIX Theme", description: "Semantic token engine", onClick: () => setLastNavEvent("DEWIX Theme") },
                  { type: "separator" },
                  { id: "changelog", label: "Changelog", onClick: () => setLastNavEvent("Changelog") },
                ],
              },
              { id: "pricing", label: "Pricing", onClick: () => setLastNavEvent("Pricing") },
            ]}
          />
        </div>

        <div>
          <div style={{ fontSize: "0.75rem", fontWeight: 600, marginBottom: "0.35rem" }}>5. Nested Dropdowns</div>
          <Navbar
            variant="elevated"
            brand={{ name: "Enterprise" }}
            items={[
              {
                id: "solutions",
                label: "Solutions",
                children: [
                  {
                    id: "engineering",
                    label: "Engineering",
                    children: [
                      { id: "frontend", label: "Frontend Kits", onClick: () => setLastNavEvent("Frontend Kits") },
                      { id: "cli", label: "CLI Tooling", onClick: () => setLastNavEvent("CLI Tooling") },
                    ],
                  },
                  { id: "design", label: "Design Teams", onClick: () => setLastNavEvent("Design Teams") },
                ],
              },
              { id: "docs", label: "Documentation", onClick: () => setLastNavEvent("Documentation") },
            ]}
          />
        </div>

        <div>
          <div style={{ fontSize: "0.75rem", fontWeight: 600, marginBottom: "0.35rem" }}>6. Avatar & Profile Menu</div>
          <Navbar
            brand={{ name: "Dashboard", logo: brandLogo }}
            items={[{ id: "projects", label: "Projects" }, { id: "team", label: "Team" }]}
            profile={{
              name: "Alex Morgan",
              email: "alex@dewix.dev",
              role: "Admin",
              showName: true,
              menuItems: [
                { label: "Profile Settings", onSelect: () => setLastNavEvent("Profile Settings") },
                { label: "API Keys", onSelect: () => setLastNavEvent("API Keys") },
              ],
              onLogout: () => setLastNavEvent("Logged out"),
            }}
          />
        </div>

        <div>
          <div style={{ fontSize: "0.75rem", fontWeight: 600, marginBottom: "0.35rem" }}>7. Action Buttons</div>
          <Navbar
            brand={{ name: "Launchpad" }}
            items={[{ id: "features", label: "Features" }, { id: "faq", label: "FAQ" }]}
            actions={{
              secondary: { label: "Sign In", onClick: () => setLastNavEvent("Sign In") },
              primary: { label: "Get Started", onClick: () => setLastNavEvent("Get Started") },
            }}
          />
        </div>

        <div>
          <div style={{ fontSize: "0.75rem", fontWeight: 600, marginBottom: "0.35rem" }}>8. Centered Navigation</div>
          <Navbar
            placement="center"
            brand={{ name: "Studio", logo: brandLogo }}
            items={[
              { id: "work", label: "Work" },
              { id: "about", label: "About" },
              { id: "contact", label: "Contact" },
            ]}
            actions={{ primary: { label: "Hire Us", onClick: () => setLastNavEvent("Hire Us") } }}
          />
        </div>

        <div>
          <div style={{ fontSize: "0.75rem", fontWeight: 600, marginBottom: "0.35rem" }}>9. Floating Navbar</div>
          <Navbar
            variant="floating"
            placement="center"
            brand={{ name: "Float", logo: brandLogo }}
            items={[
              { id: "home", label: "Home" },
              { id: "explore", label: "Explore" },
              { id: "saved", label: "Saved" },
            ]}
            actions={{ primary: { label: "Upgrade", size: "sm", onClick: () => setLastNavEvent("Upgrade") } }}
          />
        </div>

        <div
          style={{
            padding: "1rem",
            borderRadius: "var(--dewix-radius-md)",
            background: "linear-gradient(135deg, rgba(124,58,237,0.18), rgba(37,99,235,0.18))",
          }}
        >
          <div style={{ fontSize: "0.75rem", fontWeight: 600, marginBottom: "0.35rem" }}>10. Transparent Navbar</div>
          <Navbar
            variant="transparent"
            brand={{ name: "GlassNav" }}
            items={[{ id: "a", label: "Showcase" }, { id: "b", label: "Community" }]}
            actions={{ secondary: { label: "Docs", onClick: () => setLastNavEvent("Docs") } }}
          />
        </div>

        <div>
          <div style={{ fontSize: "0.75rem", fontWeight: 600, marginBottom: "0.35rem" }}>11. Responsive Mobile Navbar (Controlled Open Toggle)</div>
          <Navbar
            mobileBreakpoint="xl"
            mobileOpen={mobileOpen}
            onMobileOpenChange={setMobileOpen}
            lockScrollOnMobileOpen={false}
            brand={{ name: "ResponsiveNav", logo: brandLogo }}
            items={[
              { id: "m-home", label: "Home", onClick: () => setLastNavEvent("Mobile Home") },
              {
                id: "m-menu",
                label: "Resources",
                children: [
                  { id: "m-guides", label: "Guides", onClick: () => setLastNavEvent("Guides") },
                  { id: "m-api", label: "API Reference", onClick: () => setLastNavEvent("API Reference") },
                ],
              },
            ]}
            actions={{ primary: { label: "Console", onClick: () => setLastNavEvent("Console") } }}
          />
        </div>

        <div>
          <div style={{ fontSize: "0.75rem", fontWeight: 600, marginBottom: "0.35rem" }}>12. Fully Customized Navbar (Direct Styling Props)</div>
          <Navbar
            size="lg"
            background="#1e1b4b"
            color="#f8fafc"
            borderColor="#4338ca"
            radius="14px"
            brand={<span style={{ fontWeight: 800, color: "#c4b5fd" }}>AURORA</span>}
            items={[
              { id: "c1", label: "Overview", onClick: () => setLastNavEvent("Custom Overview") },
              { id: "c2", label: "Deployments", onClick: () => setLastNavEvent("Custom Deployments") },
            ]}
            actions={{
              primary: { label: "Deploy", variant: "secondary", onClick: () => setLastNavEvent("Deploy") },
            }}
            profile={{
              name: "Dev Lead",
              menuItems: [{ label: "Settings", onSelect: () => setLastNavEvent("Custom Settings") }],
            }}
          />
        </div>
      </div>
    </div>
  );
}

function SidebarShowcaseSection() {
  const [activeId, setActiveId] = useState("pending");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lastAction, setLastAction] = useState("None");

  const dashIcon = <span>◫</span>;
  const boxIcon = <span>⛁</span>;
  const usersIcon = <span>☺</span>;
  const gearIcon = <span>⚙</span>;

  const baseItems: SidebarItem[] = [
    { type: "label", label: "MAIN MENU" },
    { id: "dashboard", label: "Dashboard", icon: dashIcon },
    {
      id: "orders",
      label: "Orders",
      icon: boxIcon,
      children: [
        { id: "all-orders", label: "All Orders", badge: <Badge size="sm">752</Badge> },
        { id: "pending", label: "Pending", badge: <Badge size="sm" colorScheme="warning">214</Badge> },
        { id: "shipped", label: "Shipped", badge: <Badge size="sm" colorScheme="success">123</Badge> },
      ],
    },
    { id: "customers", label: "Customers", icon: usersIcon },
    { type: "separator" },
    { type: "label", label: "SYSTEM" },
    { id: "settings", label: "Settings", icon: gearIcon },
  ];

  return (
    <div
      style={{
        display: "grid",
        gap: "1.25rem",
        padding: "1.25rem",
        borderRadius: "var(--dewix-radius-lg)",
        border: "1px solid var(--dewix-color-border)",
        background: "var(--dewix-color-surface)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "1.125rem" }}>Sidebar</h2>
          <p
            style={{
              margin: "0.25rem 0 0",
              fontSize: "0.875rem",
              color: "var(--dewix-color-text-muted)",
            }}
          >
            12 interactive Sidebar variations: collapsible rail, nested menus, active ancestors, dark/floating/right variants, and mobile drawer.
          </p>
        </div>
        <Badge variant="soft" colorScheme="info">
          Active: {activeId} | Event: {lastAction}
        </Badge>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "1.25rem",
          alignItems: "start",
        }}
      >
        {/* 1. Default Sidebar */}
        <div style={{ height: 340, border: "1px solid var(--dewix-color-border)", borderRadius: 8, overflow: "hidden", display: "flex" }}>
          <Sidebar
            responsive={false}
            collapsible={false}
            header={{ title: "1. Default" }}
            items={[
              { id: "d-home", label: "Home", icon: dashIcon },
              { id: "d-team", label: "Team", icon: usersIcon },
              { id: "d-set", label: "Settings", icon: gearIcon },
            ]}
            defaultActiveItem="d-home"
          />
        </div>

        {/* 2. Collapsible + 3. Nested + 4. Active Ancestor + 5. Badges + 6. Labels + 7. Profile */}
        <div style={{ height: 420, border: "1px solid var(--dewix-color-border)", borderRadius: 8, overflow: "hidden", display: "flex" }}>
          <Sidebar
            responsive={false}
            collapsed={collapsed}
            onCollapsedChange={setCollapsed}
            header={{ title: "Urbanly", subtitle: "2–7. Full Featured", logo: "🛡️" }}
            items={baseItems}
            activeItem={activeId}
            onActiveChange={(k) => {
              setActiveId(k);
              setLastAction(`Selected ${k}`);
            }}
            profile={{
              name: "Jack Williams",
              email: "jack.will95@gmail.com",
              role: "Admin",
              menuItems: [
                { label: "View Profile", onSelect: () => setLastAction("View Profile") },
                { label: "Account Settings", onSelect: () => setLastAction("Account Settings") },
              ],
              onLogout: () => setLastAction("Logged out"),
            }}
          />
        </div>

        {/* 8. Dark Sidebar */}
        <div style={{ height: 380, borderRadius: 10, overflow: "hidden", display: "flex" }}>
          <Sidebar
            responsive={false}
            variant="dark"
            header={{ title: "monaco", subtitle: "8. Dark Variant", logo: "▪" }}
            items={baseItems}
            defaultActiveItem="dashboard"
            profile={{
              name: "Alex Chen",
              role: "Enterprise",
            }}
          />
        </div>

        {/* 9. Right-positioned Sidebar */}
        <div style={{ height: 320, border: "1px solid var(--dewix-color-border)", borderRadius: 8, overflow: "hidden", display: "flex", justifyContent: "flex-end" }}>
          <Sidebar
            responsive={false}
            position="right"
            variant="bordered"
            header={{ title: "9. Right Sidebar" }}
            items={[
              { id: "r1", label: "Inspector", icon: dashIcon },
              { id: "r2", label: "Layers", icon: boxIcon },
            ]}
            defaultActiveItem="r1"
          />
        </div>

        {/* 10. Floating Sidebar */}
        <div style={{ height: 340, background: "linear-gradient(135deg, rgba(37,99,235,0.12), rgba(124,58,237,0.12))", borderRadius: 12, display: "flex" }}>
          <Sidebar
            responsive={false}
            variant="floating"
            header={{ title: "10. Floating" }}
            items={[
              { id: "f1", label: "Overview", icon: dashIcon },
              { id: "f2", label: "Reports", icon: boxIcon, badge: <Badge size="sm" colorScheme="primary">3</Badge> },
            ]}
            defaultActiveItem="f1"
            footer={<div style={{ fontSize: 11, opacity: 0.75 }}>v1.0.0</div>}
          />
        </div>

        {/* 11. Responsive Mobile Drawer + 12. Fully Customized */}
        <div style={{ display: "grid", gap: "0.75rem" }}>
          <Button variant="outline" onClick={() => setMobileOpen(true)}>
            11. Open Mobile Sidebar Drawer
          </Button>
          <Sidebar
            mobileBreakpoint="xl"
            mobileOpen={mobileOpen}
            onMobileOpenChange={setMobileOpen}
            showMobileTrigger={false}
            variant="elevated"
            background="#f5f3ff"
            color="#2e1065"
            borderColor="#ddd6fe"
            radius="14px"
            header={{ title: "12. Custom Styled" }}
            items={baseItems}
            defaultActiveItem="dashboard"
          />
        </div>
      </div>
    </div>
  );
}

function MegaMenuShowcaseSection() {
  const [lastSelected, setLastSelected] = useState("None");

  const multiColSections: MegaMenuSection[] = [
    {
      title: "Platform",
      items: [
        { label: "Analytics", description: "Real-time product insights", href: "#analytics" },
        { label: "Automation", description: "Workflow orchestration", href: "#automation" },
        { label: "Edge Network", description: "Global low-latency routing", href: "#edge" }
      ]
    },
    {
      title: "Developers",
      items: [
        { label: "SDKs & CLI", description: "TypeScript & Python kits", href: "#sdks" },
        { label: "API Reference", description: "REST & GraphQL docs", href: "#api" },
        { label: "Legacy v1", description: "Deprecated endpoints", disabled: true }
      ]
    },
    {
      title: "Company",
      items: [
        { label: "Customers", description: "Case studies & stories", href: "#customers" },
        { label: "Security", description: "SOC 2 & GDPR compliance", href: "#security" }
      ]
    }
  ];

  const categoryList: MegaMenuCategory[] = [
    {
      id: "compute",
      label: "Cloud & Compute",
      badge: <Badge size="sm" colorScheme="primary">Core</Badge>,
      sections: [
        {
          title: "Infrastructure",
          items: [
            { label: "Serverless Functions", description: "Scale to zero automatically", href: "#fn" },
            { label: "Managed Kubernetes", description: "Zero-ops container clusters", href: "#k8s" }
          ]
        }
      ]
    },
    {
      id: "ai",
      label: "AI Platform",
      badge: <Badge size="sm" colorScheme="success">New</Badge>,
      sections: [
        {
          title: "Intelligence",
          items: [
            { label: "Model Gateway", description: "Unified LLM routing", href: "#gateway" },
            { label: "Vector Search", description: "Sub-millisecond embeddings", href: "#vectors" }
          ]
        }
      ]
    }
  ];

  const iconSections: MegaMenuSection[] = [
    {
      title: "Integrations",
      items: [
        {
          label: "GitHub Sync",
          description: "Deploy on every push",
          icon: <span>⚡</span>,
          badge: <Badge size="sm" colorScheme="info">Popular</Badge>,
          href: "#github"
        },
        {
          label: "Slack Alerts",
          description: "Incident notifications",
          icon: <span>🔔</span>,
          badge: <Badge size="sm" colorScheme="warning">Beta</Badge>,
          href: "#slack"
        }
      ]
    },
    {
      title: "Observability",
      items: [
        {
          label: "Live Logs",
          description: "Stream production traces",
          icon: <span>📊</span>,
          href: "#logs"
        },
        {
          label: "Uptime Monitors",
          description: "Global synthetic checks",
          icon: <span>🛡️</span>,
          href: "#uptime"
        }
      ]
    }
  ];

  return (
    <div style={{ display: "grid", gap: 16, padding: 16, border: "1px solid var(--dewix-color-border)", borderRadius: "var(--dewix-radius-md)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <h2 style={{ margin: 0 }}>MegaMenu Showcase</h2>
        <span style={{ fontSize: 12, color: "var(--dewix-color-text-muted)" }}>
          Last selected: <strong>{lastSelected}</strong>
        </span>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        {/* 1. Basic multi-column MegaMenu */}
        <MegaMenu
          trigger={<Button variant="outline">1. Multi-Column</Button>}
          sections={multiColSections}
          columns={3}
          onItemSelect={(item) => setLastSelected(String(item.label))}
        />

        {/* 2. Category navigation */}
        <MegaMenu
          layout="category"
          trigger={<Button variant="outline">2. Category Nav</Button>}
          categories={categoryList}
          onItemSelect={(item) => setLastSelected(String(item.label))}
        />

        {/* 3. Featured cards */}
        <MegaMenu
          layout="featured"
          variant="elevated"
          trigger={<Button variant="outline">3. Featured Cards</Button>}
          sections={multiColSections.slice(0, 2)}
          columns={2}
          featured={{
            title: "DEWIX 2.0 Launch",
            description: "Explore the new design tokens, MegaMenu, and Sidebar components.",
            badge: <Badge size="sm" colorScheme="primary">Featured</Badge>,
            href: "#launch",
            linkLabel: "Read announcement"
          }}
          footer={[
            { label: "View all products", href: "#all" },
            { label: "Schedule demo", href: "#demo" }
          ]}
        />

        {/* 4. Icon and badge navigation */}
        <MegaMenu
          trigger={<Button variant="outline">4. Icons & Badges</Button>}
          sections={iconSections}
          columns={2}
        />

        {/* 5. Full-width layout */}
        <MegaMenu
          layout="full-width"
          variant="bordered"
          trigger={<Button variant="outline">5. Full-Width</Button>}
          sections={multiColSections}
          columns={3}
          featured={{
            title: "Enterprise Cloud",
            description: "Dedicated clusters with 99.99% SLA.",
            linkLabel: "Contact sales",
            href: "#enterprise"
          }}
        />

        {/* 6. Compact layout */}
        <MegaMenu
          layout="compact"
          size="sm"
          trigger={<Button variant="outline">6. Compact</Button>}
          items={[
            { label: "Documentation", description: "Guides & tutorials", href: "#docs" },
            { label: "Changelog", description: "Latest updates", href: "#changelog" },
            { type: "separator" },
            { label: "Support", description: "24/7 help center", href: "#support" }
          ]}
        />

        {/* 7. Hover activation */}
        <MegaMenu
          triggerMode="hover"
          variant="floating"
          trigger={<Button variant="secondary">7. Hover Activation</Button>}
          sections={iconSections}
          columns={2}
        />

        {/* 8. Click activation */}
        <MegaMenu
          triggerMode="click"
          trigger={<Button variant="primary">8. Click Activation</Button>}
          sections={multiColSections.slice(0, 2)}
          columns={2}
        />

        {/* 9. Custom content */}
        <MegaMenu
          trigger={<Button variant="outline">9. Custom Content</Button>}
          content={
            <div style={{ display: "grid", gap: 12, maxWidth: 360 }}>
              <strong style={{ fontSize: 15 }}>Quick Command Center</strong>
              <p style={{ margin: 0, fontSize: 13, color: "var(--dewix-color-text-muted)" }}>
                Embed any custom React UI inside MegaMenu, including forms, badges, and buttons.
              </p>
              <div style={{ display: "flex", gap: 8 }}>
                <Button size="sm" onClick={() => setLastSelected("Custom Action A")}>Action A</Button>
                <Button size="sm" variant="outline" onClick={() => setLastSelected("Custom Action B")}>Action B</Button>
              </div>
            </div>
          }
        />

        {/* 10. Fully customized styling */}
        <MegaMenu
          trigger={<Button variant="outline">10. Custom Styled</Button>}
          background="#1e1b4b"
          color="#e0e7ff"
          borderColor="#4f46e5"
          radius="16px"
          padding="20px"
          shadow="0 20px 40px rgba(30, 27, 75, 0.35)"
          items={[
            { label: "Midnight Theme", description: "Direct styling props override", href: "#midnight" },
            { label: "Indigo Tokens", description: "Custom radius, padding & shadow", href: "#indigo" }
          ]}
        />
      </div>
    </div>
  );
}

function MenuBarShowcaseSection() {
  const [lastAction, setLastAction] = useState("None");
  const [showRulers, setShowRulers] = useState(true);
  const [showMinimap, setShowMinimap] = useState(false);
  const [zoomMode, setZoomMode] = useState("100%");
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const editorItems: MenuBarMenuConfig[] = [
    {
      label: "File",
      items: [
        { label: "New File", shortcut: "⌘ N", onSelect: () => setLastAction("New File") },
        { label: "Open...", shortcut: "⌘ O", onSelect: () => setLastAction("Open") },
        { type: "separator" },
        { label: "Save", disabled: true },
        {
          label: "Export",
          children: [
            { label: "PDF Document", onSelect: () => setLastAction("Export PDF") },
            { label: "PNG Image", onSelect: () => setLastAction("Export PNG") }
          ]
        },
        { type: "separator" },
        { label: "Delete Project", variant: "danger", onSelect: () => setLastAction("Delete Project") }
      ]
    },
    {
      label: "Edit",
      items: [
        { label: "Undo", shortcut: "⌘ Z", onSelect: () => setLastAction("Undo") },
        { label: "Redo", shortcut: "⌘ ⇧ Z", onSelect: () => setLastAction("Redo") },
        { type: "separator" },
        { label: "Find & Replace", description: "Search across workspace", shortcut: "⌘ F" }
      ]
    },
    {
      label: "View",
      items: [
        {
          type: "checkbox",
          label: "Show Rulers",
          checked: showRulers,
          onCheckedChange: setShowRulers
        },
        {
          type: "checkbox",
          label: "Show Minimap",
          checked: showMinimap,
          onCheckedChange: setShowMinimap
        },
        { type: "separator" },
        { type: "label", label: "Zoom Level" },
        {
          type: "radio-group",
          value: zoomMode,
          onValueChange: setZoomMode,
          items: [
            { value: "75%", label: "75%" },
            { value: "100%", label: "100% (Default)" },
            { value: "125%", label: "125%" }
          ]
        }
      ]
    }
  ];

  return (
    <div style={{ display: "grid", gap: 16, padding: 16, border: "1px solid var(--dewix-color-border)", borderRadius: "var(--dewix-radius-md)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <h2 style={{ margin: 0 }}>MenuBar Showcase (Data-Driven Only)</h2>
        <span style={{ fontSize: 12, color: "var(--dewix-color-text-muted)" }}>
          Action: <strong>{lastAction}</strong> | Rulers: <strong>{showRulers ? "On" : "Off"}</strong> | Zoom: <strong>{zoomMode}</strong>
        </span>
      </div>

      <div style={{ display: "grid", gap: 12 }}>
        <div>
          <div style={{ fontSize: 12, marginBottom: 6, color: "var(--dewix-color-text-muted)" }}>1. Default Desktop MenuBar (click or hover-switch when open, Arrow keys supported)</div>
          <MenuBar items={editorItems} />
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 12, marginBottom: 6, color: "var(--dewix-color-text-muted)" }}>2. Elevated + Small</div>
            <MenuBar variant="elevated" size="sm" items={editorItems} />
          </div>
          <div>
            <div style={{ fontSize: 12, marginBottom: 6, color: "var(--dewix-color-text-muted)" }}>3. Bordered + Large</div>
            <MenuBar variant="bordered" size="lg" items={editorItems} />
          </div>
        </div>

        <div>
          <div style={{ fontSize: 12, marginBottom: 6, color: "var(--dewix-color-text-muted)" }}>4. Controlled Open Menu &amp; Custom Styled</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
            <MenuBar
              openMenu={openMenu}
              onOpenChange={setOpenMenu}
              background="#1e1b4b"
              color="#e0e7ff"
              borderColor="#4f46e5"
              radius="10px"
              items={editorItems}
            />
            <Button size="sm" variant="outline" onClick={() => setOpenMenu(openMenu === "View" ? null : "View")}>
              Toggle View Menu
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CommandPaletteShowcaseSection() {
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [lastCmd, setLastCmd] = useState("None");

  const fullItems: CommandPaletteItem[] = [
    {
      id: "dashboard",
      label: "Go to Dashboard",
      description: "Open your main analytics overview",
      category: "Navigation",
      keywords: ["home", "overview"],
      icon: <span>🏠</span>,
      shortcut: "⌘ D",
      onSelect: () => setLastCmd("Go to Dashboard")
    },
    {
      id: "settings",
      label: "Open Settings",
      description: "Configure workspace & billing",
      category: "Navigation",
      icon: <span>⚙️</span>,
      shortcut: "⌘ ,",
      onSelect: () => setLastCmd("Open Settings")
    },
    {
      id: "create-project",
      label: "Create Project",
      description: "Start a new repository",
      category: "Actions",
      keywords: ["new", "add", "init"],
      icon: <span>✨</span>,
      shortcut: "⌘ N",
      onSelect: () => setLastCmd("Create Project")
    },
    {
      id: "theme-sub",
      label: "Switch Theme",
      description: "Choose light, dark, or emerald",
      category: "Preferences",
      icon: <span>🎨</span>,
      children: [
        { id: "t-light", label: "Light Theme", onSelect: () => setLastCmd("Light Theme") },
        { id: "t-dark", label: "Dark Theme", onSelect: () => setLastCmd("Dark Theme") }
      ]
    },
    {
      id: "archived",
      label: "Legacy Export (Disabled)",
      category: "Actions",
      disabled: true
    },
    {
      id: "delete-ws",
      label: "Delete Workspace",
      description: "Permanently remove all data",
      category: "Danger Zone",
      destructive: true,
      icon: <span>🗑️</span>,
      onSelect: () => setLastCmd("Delete Workspace")
    }
  ];

  const presets: { id: string; label: string }[] = [
    { id: "basic", label: "1. Basic (⌘K)" },
    { id: "grouped", label: "2. Grouped Commands" },
    { id: "icons", label: "3. Icons & Descriptions" },
    { id: "shortcuts", label: "4. Keyboard Shortcuts" },
    { id: "keywords", label: "5. Search Keywords" },
    { id: "destructive", label: "6. Disabled & Destructive" },
    { id: "recent", label: "7. Recent Commands" },
    { id: "loading", label: "8. Loading & Empty" },
    { id: "controlled", label: "9. Controlled State" },
    { id: "styled", label: "10. Custom Styled" }
  ];

  return (
    <div style={{ display: "grid", gap: 16, padding: 16, border: "1px solid var(--dewix-color-border)", borderRadius: "var(--dewix-radius-md)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <h2 style={{ margin: 0 }}>CommandPalette Showcase</h2>
        <span style={{ fontSize: 12, color: "var(--dewix-color-text-muted)" }}>
          Last executed: <strong>{lastCmd}</strong> | Press <strong>⌘K / Ctrl+K</strong>
        </span>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {presets.map((p) => (
          <Button
            key={p.id}
            size="sm"
            variant="outline"
            onClick={() => setActivePreset(p.id)}
          >
            {p.label}
          </Button>
        ))}
      </div>

      {/* Global ⌘K / Ctrl+K instance */}
      <CommandPalette
        open={activePreset === "basic" || activePreset === "grouped" || activePreset === "icons" || activePreset === "shortcuts" || activePreset === "keywords" || activePreset === "destructive" || activePreset === "controlled" ? true : undefined}
        onOpenChange={(next) => {
          if (!next) setActivePreset(null);
        }}
        items={fullItems}
      />

      {/* 7. Recent Commands */}
      <CommandPalette
        open={activePreset === "recent"}
        onOpenChange={(next) => {
          if (!next) setActivePreset(null);
        }}
        shortcut={false}
        items={fullItems}
        recentIds={["create-project", "dashboard"]}
      />

      {/* 8. Custom Loading & Empty State */}
      <CommandPalette
        open={activePreset === "loading"}
        onOpenChange={(next) => {
          if (!next) setActivePreset(null);
        }}
        shortcut={false}
        loading
        loadingContent={<div style={{ padding: 24, textAlign: "center" }}>Fetching workspace commands...</div>}
        emptyContent={<div style={{ padding: 24, textAlign: "center" }}>No commands matched your filter.</div>}
        items={fullItems}
      />

      {/* 10. Custom Styled & Elevated Variant */}
      <CommandPalette
        open={activePreset === "styled"}
        onOpenChange={(next) => {
          if (!next) setActivePreset(null);
        }}
        shortcut={false}
        variant="elevated"
        size="lg"
        background="#1e1b4b"
        color="#e0e7ff"
        borderColor="#4f46e5"
        radius="18px"
        items={fullItems}
      />
    </div>
  );
}

function ContextMenuShowcaseSection() {
  const [lastAction, setLastAction] = useState("None");
  const [pinned, setPinned] = useState(true);
  const [sortBy, setSortBy] = useState("name");

  const cardStyle: React.CSSProperties = {
    padding: "16px",
    border: "1px dashed var(--dewix-color-border)",
    borderRadius: "var(--dewix-radius-md)",
    background: "var(--dewix-color-surface)",
    cursor: "context-menu",
    fontSize: 13
  };

  const fullMenu: ContextMenuItemConfig[] = [
    { id: "open", label: "Open", icon: <span>📂</span>, shortcut: "Enter", onSelect: () => setLastAction("Open") },
    { id: "rename", label: "Rename", icon: <span>✏️</span>, shortcut: "F2", onSelect: () => setLastAction("Rename") },
    { type: "separator" },
    {
      id: "share",
      label: "Share",
      icon: <span>🔗</span>,
      children: [
        { id: "copy", label: "Copy Link", onSelect: () => setLastAction("Copy Link") },
        { id: "email", label: "Send Email", onSelect: () => setLastAction("Send Email") }
      ]
    },
    { id: "locked", label: "Archive (Disabled)", disabled: true },
    { type: "separator" },
    { id: "delete", label: "Delete", destructive: true, icon: <span>🗑️</span>, onSelect: () => setLastAction("Delete") }
  ];

  return (
    <div style={{ display: "grid", gap: 16, padding: 16, border: "1px solid var(--dewix-color-border)", borderRadius: "var(--dewix-radius-md)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <h2 style={{ margin: 0 }}>ContextMenu Showcase (Data-Driven Only)</h2>
        <span style={{ fontSize: 12, color: "var(--dewix-color-text-muted)" }}>
          Action: <strong>{lastAction}</strong> | Pinned: <strong>{pinned ? "Yes" : "No"}</strong> | Sort: <strong>{sortBy}</strong>
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
        {/* 1. Basic right-click menu */}
        <ContextMenu items={[{ label: "Copy", onSelect: () => setLastAction("Copy") }, { label: "Paste", onSelect: () => setLastAction("Paste") }]}>
          <div style={cardStyle}><strong>1. Basic Right-Click</strong><div style={{ opacity: 0.7 }}>Right-click anywhere here</div></div>
        </ContextMenu>

        {/* 2. File-card context menu */}
        <ContextMenu items={fullMenu}>
          <div style={cardStyle}><strong>2. File Card</strong><div style={{ opacity: 0.7 }}>design-spec.fig (Right-click)</div></div>
        </ContextMenu>

        {/* 3. Nested submenu */}
        <ContextMenu items={[{ label: "Export", children: [{ label: "PDF" }, { label: "SVG" }, { label: "PNG" }] }]}>
          <div style={cardStyle}><strong>3. Nested Submenu</strong><div style={{ opacity: 0.7 }}>Right-click → Export</div></div>
        </ContextMenu>

        {/* 4. Icons and shortcuts */}
        <ContextMenu items={[{ label: "Duplicate", icon: <span>📄</span>, shortcut: "⌘ D" }, { label: "Inspect", icon: <span>🔍</span>, shortcut: "⌘ ⌥ I" }]}>
          <div style={cardStyle}><strong>4. Icons &amp; Shortcuts</strong><div style={{ opacity: 0.7 }}>Right-click to view</div></div>
        </ContextMenu>

        {/* 5. Destructive actions */}
        <ContextMenu items={[{ label: "Edit", onSelect: () => setLastAction("Edit") }, { type: "separator" }, { label: "Delete Permanently", destructive: true, onSelect: () => setLastAction("Delete Permanently") }]}>
          <div style={cardStyle}><strong>5. Destructive Action</strong><div style={{ opacity: 0.7 }}>Danger-styled item</div></div>
        </ContextMenu>

        {/* 6. Disabled items & separators */}
        <ContextMenu items={[{ type: "label", label: "Permissions" }, { label: "View Only" }, { label: "Admin Override", disabled: true }, { type: "separator" }, { label: "Request Access" }]}>
          <div style={cardStyle}><strong>6. Disabled &amp; Labels</strong><div style={{ opacity: 0.7 }}>Right-click to inspect</div></div>
        </ContextMenu>

        {/* 7. Checkbox items */}
        <ContextMenu trigger="both" items={[{ type: "checkbox", label: "Pin to Sidebar", checked: pinned, onCheckedChange: setPinned }]}>
          <div style={cardStyle}><strong>7. Checkbox (Left/Right Click)</strong><div style={{ opacity: 0.7 }}>Toggle pinned state</div></div>
        </ContextMenu>

        {/* 8. Radio groups */}
        <ContextMenu trigger="both" items={[{ type: "label", label: "Sort By" }, { type: "radio-group", value: sortBy, onValueChange: setSortBy, items: [{ value: "name", label: "Name" }, { value: "date", label: "Modified Date" }, { value: "size", label: "File Size" }] }]}>
          <div style={cardStyle}><strong>8. Radio Group (Left/Right Click)</strong><div style={{ opacity: 0.7 }}>Select sort order</div></div>
        </ContextMenu>

        {/* 9. Long-press touch behavior */}
        <ContextMenu longPressDelay={350} items={[{ label: "Touch Action A" }, { label: "Touch Action B" }]}>
          <div style={cardStyle}><strong>9. Long-Press Touch</strong><div style={{ opacity: 0.7 }}>Hold 350ms on touch devices</div></div>
        </ContextMenu>

        {/* 10. Custom styling & elevated variant */}
        <ContextMenu variant="elevated" background="#1e1b4b" color="#e0e7ff" borderColor="#4f46e5" radius="14px" items={fullMenu}>
          <div style={cardStyle}><strong>10. Custom Styled</strong><div style={{ opacity: 0.7 }}>Right-click for indigo menu</div></div>
        </ContextMenu>
      </div>
    </div>
  );
}

interface SampleMember {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: "Active" | "Invited" | "Suspended";
  projects: number;
}

const SAMPLE_MEMBERS: SampleMember[] = [
  { id: "m1", name: "Aarav Patel", email: "aarav@dewix.dev", role: "Lead Engineer", department: "Platform", status: "Active", projects: 14 },
  { id: "m2", name: "Maya Lin", email: "maya@dewix.dev", role: "Design Lead", department: "Design", status: "Active", projects: 9 },
  { id: "m3", name: "Liam O'Connor", email: "liam@dewix.dev", role: "Product Manager", department: "Product", status: "Invited", projects: 4 },
  { id: "m4", name: "Sofia Rossi", email: "sofia@dewix.dev", role: "Staff Engineer", department: "Platform", status: "Active", projects: 18 },
  { id: "m5", name: "Noah Kim", email: "noah@dewix.dev", role: "QA Engineer", department: "Quality", status: "Suspended", projects: 6 },
  { id: "m6", name: "Elena Volkov", email: "elena@dewix.dev", role: "Frontend Engineer", department: "Design", status: "Active", projects: 11 }
];

function DataTableShowcaseSection() {
  const [variant, setVariant] = useState<DataTableVariant>("default");
  const [density, setDensity] = useState<DataTableDensity>("comfortable");
  const [loadingMode, setLoadingMode] = useState(false);
  const [emptyMode, setEmptyMode] = useState(false);
  const [serverPage, setServerPage] = useState(1);
  const [serverSort, setServerSort] = useState<DataTableSortItem[]>([]);
  const [bulkLog, setBulkLog] = useState("None");

  const fullColumns: DataTableColumn<SampleMember>[] = [
    {
      id: "name",
      accessorKey: "name",
      header: "Member",
      sortable: true,
      cell: ({ row }) => (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Avatar name={row.name} size="xs" />
          <div>
            <div style={{ fontWeight: 600 }}>{row.name}</div>
            <div style={{ fontSize: 11, color: "var(--dewix-color-text-muted)" }}>{row.email}</div>
          </div>
        </div>
      )
    },
    { id: "role", accessorKey: "role", header: "Role", sortable: true },
    { id: "department", accessorKey: "department", header: "Department", sortable: true },
    {
      id: "status",
      accessorKey: "status",
      header: "Status",
      sortable: true,
      cell: ({ row }) => (
        <Badge
          size="sm"
          variant="soft"
          colorScheme={row.status === "Active" ? "success" : row.status === "Invited" ? "info" : "danger"}
        >
          {row.status}
        </Badge>
      )
    },
    { id: "projects", accessorKey: "projects", header: "Projects", align: "right", sortable: true }
  ];

  const serverRows = SAMPLE_MEMBERS.slice((serverPage - 1) * 2, serverPage * 2);

  return (
    <div style={{ display: "grid", gap: 20, padding: 16, border: "1px solid var(--dewix-color-border)", borderRadius: "var(--dewix-radius-md)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <h2 style={{ margin: 0 }}>DataTable Showcase</h2>
        <span style={{ fontSize: 12, color: "var(--dewix-color-text-muted)" }}>
          Bulk action: <strong>{bulkLog}</strong>
        </span>
      </div>

      {/* 1-10: Full-featured interactive DataTable (Basic, Sorting, Search, Col Filters, Pagination, Selection, Bulk Actions, Col Visibility, Custom Badges, Expandable Rows) */}
      <div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 10, alignItems: "center" }}>
          <span style={{ fontSize: 12, fontWeight: 600 }}>1-10. Interactive Full Table:</span>
          {(["default", "minimal", "bordered", "striped", "elevated"] as DataTableVariant[]).map((v) => (
            <Button key={v} size="sm" variant={variant === v ? "primary" : "outline"} onClick={() => setVariant(v)}>
              {v}
            </Button>
          ))}
          {(["compact", "comfortable", "spacious"] as DataTableDensity[]).map((d) => (
            <Button key={d} size="sm" variant={density === d ? "secondary" : "ghost"} onClick={() => setDensity(d)}>
              {d}
            </Button>
          ))}
        </div>

        <DataTable<SampleMember>
          data={SAMPLE_MEMBERS}
          columns={fullColumns}
          variant={variant}
          density={density}
          sortable
          multiSort
          filterable
          showColumnFilters
          showColumnVisibility
          selectable
          expandable
          pagination
          defaultPageSize={4}
          pageSizeOptions={[2, 4, 6]}
          renderExpandedRow={(row) => (
            <div style={{ fontSize: 13 }}>
              <strong>{row.name}</strong> ({row.department}) — Assigned to <strong>{row.projects}</strong> active projects.
            </div>
          )}
          bulkActions={(ids) => (
            <Button size="sm" variant="danger" onClick={() => setBulkLog(`Archived ${ids.length} members`)}>
              Archive ({ids.length})
            </Button>
          )}
          rowActions={(row) => [
            { label: "View Profile", onSelect: () => setBulkLog(`Viewed ${row.name}`) },
            { label: "Remove", variant: "danger", onSelect: () => setBulkLog(`Removed ${row.name}`) }
          ]}
        />
      </div>

      {/* 11: Loading & Empty States */}
      <div style={{ display: "grid", gap: 8 }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ fontSize: 12, fontWeight: 600 }}>11. Loading &amp; Empty States:</span>
          <Button size="sm" variant="outline" onClick={() => setLoadingMode((v) => !v)}>
            Toggle Loading ({loadingMode ? "On" : "Off"})
          </Button>
          <Button size="sm" variant="outline" onClick={() => setEmptyMode((v) => !v)}>
            Toggle Empty ({emptyMode ? "On" : "Off"})
          </Button>
        </div>
        <DataTable<SampleMember>
          data={emptyMode ? [] : SAMPLE_MEMBERS.slice(0, 2)}
          columns={fullColumns.slice(0, 3)}
          loading={loadingMode}
          loadingRows={2}
          emptyMessage="No team members match your criteria."
        />
      </div>

      {/* 12: Server-Side Controlled Mode */}
      <div style={{ display: "grid", gap: 8 }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>
          12. Server-Side Controlled Mode (Page {serverPage}, Sort: {serverSort.map((s) => `${s.id}:${s.direction}`).join(", ") || "none"}):
        </div>
        <DataTable<SampleMember>
          data={serverRows}
          columns={fullColumns.slice(0, 4)}
          serverSide
          sortable
          sorting={serverSort}
          onSortingChange={setServerSort}
          pagination
          page={serverPage}
          pageSize={2}
          totalRows={SAMPLE_MEMBERS.length}
          onPageChange={setServerPage}
        />
      </div>

      {/* 13-14: Custom Styling & Compact Striped */}
      <div style={{ display: "grid", gap: 8 }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>13-14. Custom Styled &amp; Compact Density:</div>
        <DataTable<SampleMember>
          data={SAMPLE_MEMBERS.slice(0, 3)}
          columns={fullColumns.slice(0, 3)}
          density="compact"
          showRowNumbers
          background="#f5f3ff"
          color="#2e1065"
          borderColor="#c4b5fd"
          radius="14px"
        />
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <DewixProvider app={app}>
      <Showcase />
    </DewixProvider>
  </StrictMode>
);
