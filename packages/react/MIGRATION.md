# DEWIX UI — Migration Guide: Single-Component & Data-Driven APIs

`@dewix/react` has standardized on single-component, configuration-driven APIs across the entire library. All compound subcomponents (such as `Dialog.Trigger`, `Tabs.List`, `Accordion.Item`, `Form.Field`, etc.) have been removed.

## Summary of Removed Compound APIs

| Component | Removed Compound Properties | New Single-Component API |
|---|---|---|
| `Accordion` | `Accordion.Item`, `Accordion.Trigger`, `Accordion.Content` | `items: AccordionItemConfig[]` |
| `Breadcrumb` | `Breadcrumb.List`, `Breadcrumb.Item`, `Breadcrumb.Link`, `Breadcrumb.Separator`, `Breadcrumb.Current` | `items: BreadcrumbItemData[]` |
| `Dialog` | `Dialog.Trigger`, `Dialog.Content`, `Dialog.Header`, `Dialog.Title`, `Dialog.Description`, `Dialog.Body`, `Dialog.Footer`, `Dialog.Close` | `trigger`, `title`, `description`, `content` / `renderContent` / `children`, `confirm` / `confirmText` / `onConfirm`, `cancel` / `cancelText`, `footer` |
| `Drawer` | `Drawer.Trigger`, `Drawer.Content`, `Drawer.Header`, `Drawer.Title`, `Drawer.Description`, `Drawer.Body`, `Drawer.Footer`, `Drawer.Close` | `trigger`, `title`, `description`, `content` / `renderContent` / `children`, `footer` |
| `DropdownMenu` | `DropdownMenu.Trigger`, `DropdownMenu.Content`, `DropdownMenu.Item`, `DropdownMenu.Group`, `DropdownMenu.Label`, `DropdownMenu.Separator`, `DropdownMenu.Sub`, `DropdownMenu.SubTrigger`, `DropdownMenu.SubContent`, `DropdownMenu.CheckboxItem`, `DropdownMenu.RadioGroup`, `DropdownMenu.RadioItem` | `trigger`, `items: DropdownMenuItemConfig[]` |
| `Form` | `Form.Field`, `Form.Label`, `Form.Control`, `Form.Description`, `Form.Message`, `Form.Submit`, `Form.Fieldset` | `fields: FormFieldConfig[]`, `sections: FormSectionConfig[]`, `submitLabel`, `resetLabel`, `showSubmit`, `showReset`, `actions` |
| `MegaMenu` | `MegaMenu.Trigger`, `MegaMenu.Content` | `trigger`, `content`, `sections`, `items`, `categories`, `featured`, `footer` |
| `Popover` | `Popover.Trigger`, `Popover.Content` | `trigger`, `content` |
| `Stepper` | `Stepper.Step` | `steps: StepperStepData[]` |
| `Tabs` | `Tabs.List`, `Tabs.Trigger`, `Tabs.Content` | `items: TabItem[]` |

---

## Before & After Examples

### Dialog

**Before:**
```tsx
<Dialog>
  <Dialog.Trigger>
    <Button variant="danger">Delete Project</Button>
  </Dialog.Trigger>
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>Delete project?</Dialog.Title>
      <Dialog.Description>This action cannot be undone.</Dialog.Description>
    </Dialog.Header>
    <Dialog.Body>Are you sure?</Dialog.Body>
    <Dialog.Footer>
      <Dialog.Close><Button variant="outline">Cancel</Button></Dialog.Close>
      <Dialog.Close><Button variant="danger">Delete</Button></Dialog.Close>
    </Dialog.Footer>
  </Dialog.Content>
</Dialog>
```

**After:**
```tsx
<Dialog
  trigger={<Button variant="danger">Delete Project</Button>}
  title="Delete project?"
  description="This action cannot be undone."
  content="Are you sure?"
  cancelText="Cancel"
  confirm={{ label: "Delete", variant: "danger", onClick: handleDelete }}
/>
```

### Tabs

**Before:**
```tsx
<Tabs defaultValue="overview">
  <Tabs.List>
    <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
    <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Content value="overview"><Overview /></Tabs.Content>
  <Tabs.Content value="settings"><Settings /></Tabs.Content>
</Tabs>
```

**After:**
```tsx
<Tabs
  defaultValue="overview"
  items={[
    { value: "overview", label: "Overview", content: <Overview /> },
    { value: "settings", label: "Settings", content: <Settings /> },
  ]}
/>
```

### Accordion

**Before:**
```tsx
<Accordion type="multiple">
  <Accordion.Item value="item-1">
    <Accordion.Trigger>What is DEWIX?</Accordion.Trigger>
    <Accordion.Content>DEWIX is a modern UI ecosystem.</Accordion.Content>
  </Accordion.Item>
</Accordion>
```

**After:**
```tsx
<Accordion
  type="multiple"
  items={[
    {
      value: "item-1",
      title: "What is DEWIX?",
      content: "DEWIX is a modern UI ecosystem.",
    },
  ]}
/>
```

### Form

**Before:**
```tsx
<Form initialValues={{ name: "" }} onSubmit={handleSubmit}>
  <Form.Field name="name" rules={{ required: "Name is required" }}>
    <Form.Label>Name</Form.Label>
    <Form.Control as={Input} placeholder="Your name" />
    <Form.Message />
  </Form.Field>
  <Form.Submit>Save</Form.Submit>
</Form>
```

**After:**
```tsx
<Form
  initialValues={{ name: "" }}
  onSubmit={handleSubmit}
  submitLabel="Save"
  fields={[
    {
      name: "name",
      label: "Name",
      component: Input,
      componentProps: { placeholder: "Your name" },
      rules: { required: "Name is required" },
    },
  ]}
/>
```

### DropdownMenu, Popover, MegaMenu, Drawer, Breadcrumb, Stepper

- **`DropdownMenu`**: Pass `trigger` and `items` (discriminated union supporting `item`, `separator`, `label`, `group`, `checkbox`, `radio-group`, and `sub`).
- **`Popover`**: Pass `trigger` and `content`.
- **`MegaMenu`**: Pass `trigger` with `sections`, `items`, `categories`, `featured`, `footer`, or `content`.
- **`Drawer`**: Pass `trigger`, `title`, `description`, `content` / `renderContent` / `children`, and `footer`.
- **`Breadcrumb`**: Pass `items: BreadcrumbItemData[]`.
- **`Stepper`**: Pass `steps: StepperStepData[]`.
