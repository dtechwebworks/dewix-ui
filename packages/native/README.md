# @dewix/native

React Native UI components for the Dewix design system: forms, overlays, navigation, date and time pickers, and charts. Light and dark themes come from [`@dewix/theme`](https://www.npmjs.com/package/@dewix/theme).

- Written in TypeScript, with type declarations included
- No native modules: the only peer dependencies are `react` and `react-native`
- No icon, date or chart libraries

## Installation

```sh
npm install @dewix/native
# or: yarn add @dewix/native / pnpm add @dewix/native
```

Requires `react >= 18` and `react-native >= 0.72`. The package is developed against React Native 0.89.

## Quick start

```tsx
import {
  Button,
  DewixNativeProvider,
  Input,
  ToastProvider,
  useToast,
} from "@dewix/native";
import { View } from "react-native";

function Form() {
  const toast = useToast();
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Input label="Email" placeholder="you@example.com" clearable />
      <Button title="Save" onPress={() => toast.success("Saved")} />
    </View>
  );
}

export default function App() {
  return (
    <DewixNativeProvider>
      <ToastProvider>
        <Form />
      </ToastProvider>
    </DewixNativeProvider>
  );
}
```

`ToastProvider` is required wherever you call `useToast()`.

## Theming

`DewixNativeProvider` follows the system color scheme by default.

| Prop | Purpose |
| --- | --- |
| `initialMode` | `"light"`, `"dark"` or `"system"` (default) |
| `mode` | Controlled mode. `setMode` has no effect while this is set |
| `light`, `dark` | Replacement `Theme` objects |

```tsx
import { Button, useDewixTheme } from "@dewix/native";

export function ThemeToggle() {
  const { isDark, setMode } = useDewixTheme();
  return (
    <Button
      title={isDark ? "Light mode" : "Dark mode"}
      onPress={() => setMode(isDark ? "light" : "dark")}
    />
  );
}
```

Most components also accept a `theme` prop (`"light"`, `"dark"` or a `Theme`) to override one instance, and many accept style shortcuts such as `bg`, `radius`, `px`, `py` and `elevation`.

## Components

| Group | Components |
| --- | --- |
| Basics | `Button`, `Text`, `Card` (+ `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`), `Badge`, `Chip`, `Avatar`, `AvatarGroup`, `Divider`, `ListItem`, `EmptyState`, `Widget` |
| Forms | `Input`, `Textarea`, `Checkbox`, `RadioGroup`, `RadioItem`, `Switch`, `Slider`, `OTPInput`, `SearchBar`, `Select`, `Autocomplete`, `ComboBox`, `PhoneNumberField`, `NumberStepper`, `NumberPad`, `Segment` |
| Dates and time | `Calendar`, `RangeCalendar`, `DatePicker`, `DateRangePicker`, `TimePicker`, `DateTimePicker`, `DateField`, `WheelPicker`, `WheelPickerGroup`, `Agenda` |
| Feedback and overlays | `Spinner`, `SpinnerOverlay`, `Progress`, `Skeleton`, `SkeletonGroup`, `Toast`, `ToastProvider`, `Dialog`, `BottomSheet`, `Tooltip` |
| Navigation and layout | `Tabs`, `SwipeableTabs`, `MorphTabs`, `Accordion`, `AccordionItem`, `Stepper`, `Timeline`, `TimelineItem`, `SwipeableRow`, `Carousel`, `FlipCard` |
| Charts | `LineChart`, `AreaChart`, `BarChart`, `ComposedChart`, `PieChart`, `RadarChart`, `RadialChart`, `LiveChart`, `StackedMeter` |

See [API.md](./API.md) for every prop.

## Examples

### Select and dialog

```tsx
import { useState } from "react";
import { Button, Dialog, Select } from "@dewix/native";

const fruit = [
  { label: "Apple", value: "apple" },
  { label: "Mango", value: "mango" },
];

export function Example() {
  const [value, setValue] = useState("apple");
  const [open, setOpen] = useState(false);
  return (
    <>
      <Select label="Fruit" options={fruit} value={value} onValueChange={setValue} />
      <Button title="Delete" variant="destructive" onPress={() => setOpen(true)} />
      <Dialog
        visible={open}
        title="Delete item?"
        description="This cannot be undone."
        confirmText="Delete"
        confirmVariant="destructive"
        onClose={() => setOpen(false)}
        onConfirm={() => setOpen(false)}
      />
    </>
  );
}
```

`Dialog` does not close itself on confirm, so async work can keep it open.

### Bottom sheet

```tsx
import { useState } from "react";
import { BottomSheet, Button, Text } from "@dewix/native";

export function Sheet() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button title="Open" onPress={() => setOpen(true)} />
      <BottomSheet visible={open} onClose={() => setOpen(false)} title="Details" snapPoints={["40%", "80%"]}>
        <Text>Sheet content</Text>
      </BottomSheet>
    </>
  );
}
```

### Chart

```tsx
import { BarChart } from "@dewix/native";

const data = [
  { month: "Jan", web: 40, app: 24 },
  { month: "Feb", web: 52, app: 31 },
];

export function Sales() {
  return (
    <BarChart
      data={data}
      xKey="month"
      series={[{ key: "web", label: "Web" }, { key: "app", label: "App" }]}
      mode="stacked"
    />
  );
}
```

## Development

From the workspace root:

```sh
pnpm install
pnpm --filter @dewix/native typecheck
pnpm --filter @dewix/native build
```

Try components on a device or simulator with the `native-playground` app.

## License

MIT
