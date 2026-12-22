import { useEffect, useState, type ComponentType } from "react";
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Accordion,
  AccordionItem,
  Avatar,
  AvatarGroup,
  Badge,
  BottomSheet,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Chip,
  DewixNativeProvider,
  Dialog,
  Divider,
  EmptyState,
  Input,
  ListItem,
  OTPInput,
  Progress,
  RadioGroup,
  RadioItem,
  SearchBar,
  Select,
  Skeleton,
  SkeletonGroup,
  Slider,
  Spinner,
  SpinnerOverlay,
  Stepper,
  Switch,
  Tabs,
  Text,
  Textarea,
  ToastProvider,
  Tooltip,
  useDewixTheme,
  useToast,
  type ColorMode,
} from "@dewix/native";
import { CHART_DEMOS } from "./ChartDemos";
import { FULL_SCREEN, NEW_DEMOS } from "./NewDemos";

const noop = () => {};
const SIZES = ["sm", "md", "lg"] as const;
const COLORS = [
  "primary",
  "secondary",
  "success",
  "warning",
  "error",
  "info",
] as const;
const FRUIT = ["Apple", "Banana", "Cherry", "Mango", "Orange", "Papaya"].map(
  (label) => ({ label, value: label.toLowerCase() })
);

function Row({ children }: { children: React.ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

function ButtonDemo() {
  const [loading, setLoading] = useState(false);
  const [last, setLast] = useState("Tap any button to test");
  const load = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setLast("Saved!");
    }, 1500);
  };
  return (
    <>
      <Text variant="caption">{last}</Text>
      {(
        [
          "primary",
          "secondary",
          "outline",
          "ghost",
          "destructive",
          "link",
        ] as const
      ).map((v) => (
        <Button
          key={v}
          title={v}
          variant={v}
          onPress={() => setLast(`Pressed ${v}`)}
        />
      ))}
      <Row>
        {SIZES.map((s) => (
          <Button key={s} title={s} size={s} />
        ))}
      </Row>
      <Row>
        {(["default", "pill", "square"] as const).map((s) => (
          <Button key={s} title={s} shape={s} />
        ))}
      </Row>
      <Button
        title="Tap to Load"
        loading={loading}
        loadingText="Saving..."
        onPress={load}
      />
      <Button title="Disabled" disabled />
      <Button title="Full Width" fullWidth variant="outline" />
      <Button
        title="Long Press Me"
        variant="secondary"
        onLongPress={() => setLast("Long pressed!")}
      />
      <Row>
        <Button title="Force Light" variant="outline" theme="light" />
        <Button title="Force Dark" variant="outline" theme="dark" />
      </Row>
    </>
  );
}

function TextDemo() {
  return (
    <>
      {(
        [
          "display",
          "h1",
          "h2",
          "h3",
          "h4",
          "body",
          "bodySmall",
          "caption",
          "label",
          "overline",
          "code",
        ] as const
      ).map((v) => (
        <Text key={v} variant={v}>
          {v}
        </Text>
      ))}
      <Text color="primary" weight="bold" align="center">
        Primary, bold, centered
      </Text>
      <Text truncate>
        Truncated: this sentence is long enough that it cannot possibly fit on
        one line of a phone screen.
      </Text>
      <Text selectable>Long press to select this text.</Text>
    </>
  );
}

function InputDemo() {
  const [email, setEmail] = useState("");
  return (
    <>
      <Input
        label="Email"
        value={email}
        onChangeText={setEmail}
        clearable
        keyboardType="email-address"
        autoCapitalize="none"
        errorText={
          email && !email.includes("@") ? "Enter a valid email" : undefined
        }
        helperText="We only use this to sign you in"
      />
      <Input label="Password" secureTextEntry placeholder="Password" />
      {SIZES.map((s) => (
        <Input key={s} size={s} placeholder={`Size ${s}`} />
      ))}
      <Input variant="filled" placeholder="Filled" leftIcon={<Text>@</Text>} />
      <Input variant="underline" placeholder="Underline" />
      <Input label="Disabled" disabled defaultValue="Can't edit" />
      <Input
        label="Read only"
        readOnly
        defaultValue="Selectable, not editable"
      />
    </>
  );
}

function TextareaDemo() {
  return (
    <>
      <Textarea
        label="Bio"
        placeholder="Tell us about yourself"
        maxLength={120}
        showCount
      />
      <Textarea
        label="Auto height"
        autoHeight
        rows={2}
        maxRows={6}
        variant="filled"
        placeholder="Grows as you type"
      />
      <Textarea label="Error" errorText="This field is required" />
    </>
  );
}

function CardDemo() {
  const toast = useToast();
  return (
    <>
      {(["elevated", "outlined", "filled"] as const).map((v) => (
        <Card
          key={v}
          variant={v}
          onPress={
            v === "filled" ? () => toast.info("Card pressed") : undefined
          }
        >
          <CardHeader>
            <CardTitle>{v} card</CardTitle>
            <CardDescription>
              {v === "filled"
                ? "This one is pressable"
                : "Header, content and footer"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Text>Card content goes here.</Text>
          </CardContent>
          <CardFooter>
            <Badge label="Footer" variant="subtle" />
          </CardFooter>
        </Card>
      ))}
      <Card theme="dark">
        <CardContent>
          <CardTitle>Forced dark</CardTitle>
          <Text>Children inherit the override.</Text>
        </CardContent>
      </Card>
    </>
  );
}

function BadgeDemo() {
  return (
    <>
      {(["solid", "subtle", "outline"] as const).map((v) => (
        <Row key={v}>
          {COLORS.map((c) => (
            <Badge key={c} label={c} variant={v} colorScheme={c} />
          ))}
        </Row>
      ))}
      <Row>
        {SIZES.map((s) => (
          <Badge key={s} label={s} size={s} pill />
        ))}
      </Row>
      <Row>
        {COLORS.map((c) => (
          <Badge key={c} dot colorScheme={c} accessibilityLabel={c} />
        ))}
      </Row>
      <Badge label="With icons" leftIcon={<Text color="#ffffff">★</Text>} />
    </>
  );
}

function ChipDemo() {
  const [tags, setTags] = useState(["React", "Native", "Theme"]);
  return (
    <>
      <Row>
        {tags.map((t) => (
          <Chip
            key={t}
            label={t}
            onClose={() => setTags((all) => all.filter((x) => x !== t))}
          />
        ))}
      </Row>
      <Button
        title="Reset tags"
        variant="link"
        onPress={() => setTags(["React", "Native", "Theme"])}
      />
      <Row>
        <Chip label="Selectable" selectable />
        <Chip label="Selected" selectable defaultSelected />
      </Row>
      <Row>
        {(["solid", "subtle", "outline"] as const).map((v) => (
          <Chip key={v} label={v} variant={v} />
        ))}
      </Row>
      <Row>
        {SIZES.map((s) => (
          <Chip key={s} size={s} label={s} />
        ))}
      </Row>
      <Chip
        label="Asha"
        avatar={<Avatar name="Asha Rao" size="xs" />}
        rightIcon={<Text>★</Text>}
      />
    </>
  );
}

function AvatarDemo() {
  return (
    <>
      <Row>
        {(["xs", "sm", "md", "lg", "xl"] as const).map((s) => (
          <Avatar key={s} size={s} name="Asha Rao" />
        ))}
      </Row>
      <Row>
        {(["circle", "rounded", "square"] as const).map((s) => (
          <Avatar
            key={s}
            shape={s}
            uri="https://i.pravatar.cc/120"
            name="Photo"
          />
        ))}
      </Row>
      <Row>
        {(["online", "offline", "busy", "away"] as const).map((s) => (
          <Avatar key={s} status={s} name={s} />
        ))}
      </Row>
      <Avatar uri="https://invalid.example/x.png" name="Broken Image" />
      <AvatarGroup max={3}>
        {["Ana", "Ben", "Chi", "Dev", "Eli"].map((n) => (
          <Avatar key={n} name={n} />
        ))}
      </AvatarGroup>
    </>
  );
}

function DividerDemo() {
  return (
    <>
      <Divider />
      <Divider label="Center" />
      <Divider label="Left" labelPosition="left" />
      <Divider label="Right" labelPosition="right" />
      <Divider dashed />
      <Divider thickness={3} color="#f59e0b" />
      <View style={[styles.row, { height: 40 }]}>
        <Text>A</Text>
        <Divider orientation="vertical" />
        <Text>B</Text>
        <Divider orientation="vertical" dashed />
        <Text>C</Text>
      </View>
    </>
  );
}

function CheckboxDemo() {
  const [items, setItems] = useState([true, false]);
  const all = items.every(Boolean);
  return (
    <>
      <Checkbox
        label="Select all"
        checked={all}
        indeterminate={!all && items.some(Boolean)}
        onCheckedChange={(v) => setItems([v, v])}
      />
      {items.map((on, i) => (
        <Checkbox
          key={i}
          label={`Item ${i + 1}`}
          checked={on}
          onCheckedChange={(v) =>
            setItems((s) => s.map((x, j) => (j === i ? v : x)))
          }
        />
      ))}
      <Checkbox label="Uncontrolled" description="With a description" />
      <Checkbox label="Error" error="You must accept the terms" />
      <Checkbox label="Disabled" disabled defaultChecked />
      <Row>
        {SIZES.map((s) => (
          <Checkbox key={s} size={s} accessibilityLabel={s} defaultChecked />
        ))}
      </Row>
    </>
  );
}

function RadioDemo() {
  return (
    <>
      <RadioGroup label="Plan" description="Pick one" defaultValue="free">
        <RadioItem
          value="free"
          label="Free"
          description="For trying things out"
        />
        <RadioItem value="pro" label="Pro" />
        <RadioItem value="old" label="Retired" disabled />
      </RadioGroup>
      <RadioGroup
        label="Horizontal"
        orientation="horizontal"
        size="sm"
        error="Choose an option"
      >
        <RadioItem value="a" label="A" />
        <RadioItem value="b" label="B" />
      </RadioGroup>
    </>
  );
}

function SwitchDemo() {
  const [on, setOn] = useState(true);
  return (
    <>
      <Switch
        value={on}
        onValueChange={setOn}
        label="Notifications"
        description={on ? "On" : "Off"}
      />
      <Switch label="Label on the left" labelPosition="left" />
      {SIZES.map((s) => (
        <Switch key={s} size={s} label={`Size ${s}`} />
      ))}
      <Switch
        label="Custom colors"
        activeColor="#16a34a"
        inactiveColor="#dc2626"
      />
      <Switch label="Disabled" disabled defaultValue />
    </>
  );
}

function SliderDemo() {
  const [v, setV] = useState(40);
  const [done, setDone] = useState(40);
  return (
    <>
      <Slider
        label="Volume"
        showValue
        value={v}
        onValueChange={setV}
        onSlidingComplete={setDone}
      />
      <Text variant="caption">Released at {done}</Text>
      <Slider label="Step 0.5" showValue min={0} max={5} step={0.5} />
      <Slider
        label="Custom colors"
        fillColor="#16a34a"
        thumbColor="#fde047"
        defaultValue={70}
      />
      <Slider label="Disabled" disabled defaultValue={30} />
    </>
  );
}

function OtpDemo() {
  const toast = useToast();
  return (
    <>
      <OTPInput
        label="6-digit code (try pasting)"
        onComplete={(c) => toast.success(`Code ${c}`)}
      />
      <OTPInput label="4-digit, masked" length={4} masked />
      <OTPInput label="Error" length={4} error="That code has expired" />
    </>
  );
}

function SelectDemo() {
  const [one, setOne] = useState("");
  return (
    <>
      <Select
        label="Fruit"
        options={FRUIT}
        value={one}
        onValueChange={setOne}
      />
      <Select label="Searchable" options={FRUIT} searchable />
      <Select
        label="Multiple"
        options={FRUIT}
        multiple
        defaultValue={["apple"]}
      />
      <Select
        label="Custom rows"
        options={FRUIT}
        renderOption={(o, s) => (
          <Text weight={s.selected ? "bold" : "regular"}>🍓 {o.label}</Text>
        )}
      />
      <Select label="Error" options={FRUIT} error="Required" />
      <Select label="Disabled" options={FRUIT} disabled />
    </>
  );
}

function SpinnerDemo() {
  const [busy, setBusy] = useState(false);
  return (
    <>
      <Row>
        {SIZES.map((s) => (
          <Spinner key={s} size={s} />
        ))}
        <Spinner size={48} color="#16a34a" />
      </Row>
      <Spinner label="Loading orders…" />
      <Button
        title="Show overlay for 2s"
        onPress={() => {
          setBusy(true);
          setTimeout(() => setBusy(false), 2000);
        }}
      />
      <SpinnerOverlay visible={busy} label="Working…" />
    </>
  );
}

function ProgressDemo() {
  const [v, setV] = useState(30);
  return (
    <>
      <Progress value={v} showLabel />
      <Button
        title="Advance"
        size="sm"
        onPress={() => setV((x) => (x >= 100 ? 0 : x + 20))}
      />
      {SIZES.map((s) => (
        <Progress key={s} size={s} value={60} colorScheme="success" />
      ))}
      <Progress value={70} size="lg" striped />
      <Progress value={50} size="lg" rounded={false} colorScheme="warning" />
      <Progress indeterminate />
    </>
  );
}

function SkeletonDemo() {
  const [loading, setLoading] = useState(true);
  return (
    <>
      <Row>
        <Skeleton shape="circle" height={48} />
        <Skeleton width={180} height={48} animation="shimmer" />
      </Row>
      <Skeleton height={100} animation="shimmer" />
      <Skeleton shape="text" width="70%" />
      <Button
        title={loading ? "Finish loading" : "Load again"}
        onPress={() => setLoading((l) => !l)}
      />
      <SkeletonGroup loading={loading}>
        <Text>Content has loaded.</Text>
      </SkeletonGroup>
    </>
  );
}

function ToastDemo() {
  const toast = useToast();
  return (
    <>
      {(["info", "success", "warning", "error"] as const).map((v) => (
        <Button
          key={v}
          title={`${v} (top)`}
          variant="outline"
          onPress={() => toast[v](`This is a ${v} toast`, { title: v })}
        />
      ))}
      <Button
        title="Bottom with action"
        onPress={() =>
          toast.show({
            message: "Message archived",
            position: "bottom",
            action: { label: "Undo", onPress: () => toast.info("Restored") },
          })
        }
      />
      <Button
        title="Stays until dismissed"
        variant="secondary"
        onPress={() => toast.info("Tap or swipe me away", { duration: 0 })}
      />
      <Button title="Dismiss all" variant="ghost" onPress={toast.dismissAll} />
    </>
  );
}

function DialogDemo() {
  const [kind, setKind] = useState<"sm" | "md" | "lg" | null>(null);
  return (
    <>
      {SIZES.map((s) => (
        <Button key={s} title={`Open ${s} dialog`} onPress={() => setKind(s)} />
      ))}
      <Dialog
        visible={kind !== null}
        size={kind ?? "md"}
        onClose={() => setKind(null)}
        title="Delete project?"
        description="This removes the project and its files. You can't undo it."
        confirmText="Delete"
        cancelText="Cancel"
        confirmVariant="destructive"
      >
        <Input placeholder="Optional reason" />
      </Dialog>
    </>
  );
}

function SheetDemo() {
  const [sheet, setSheet] = useState<"auto" | "snap" | "form" | null>(null);
  const close = () => setSheet(null);
  return (
    <>
      <Button title="Content height" onPress={() => setSheet("auto")} />
      <Button
        title="Snap points (drag the handle)"
        onPress={() => setSheet("snap")}
      />
      <Button title="Form with keyboard" onPress={() => setSheet("form")} />
      <BottomSheet
        visible={sheet === "auto"}
        onClose={close}
        title="Options"
        footer={<Button title="Close" onPress={close} />}
      >
        <ListItem title="Share" chevron onPress={noop} />
        <ListItem title="Rename" chevron onPress={noop} />
      </BottomSheet>
      <BottomSheet
        visible={sheet === "snap"}
        onClose={close}
        title="Snap points"
        snapPoints={[0.4, 0.85]}
      >
        {Array.from({ length: 30 }, (_, i) => (
          <ListItem key={i} title={`Row ${i + 1}`} divider />
        ))}
      </BottomSheet>
      <BottomSheet
        visible={sheet === "form"}
        onClose={close}
        title="New item"
        footer={<Button title="Save" onPress={close} />}
      >
        <Input label="Name" />
        <Textarea label="Notes" rows={3} />
      </BottomSheet>
    </>
  );
}

const TABS = [
  { value: "all", label: "All", badge: 12, content: <Text>All items</Text> },
  {
    value: "open",
    label: "Open",
    icon: <Text>●</Text>,
    content: <Text>Open items</Text>,
  },
  { value: "done", label: "Done", content: <Text>Done items</Text> },
];
function TabsDemo() {
  return (
    <>
      <Tabs items={TABS} />
      <Tabs items={TABS} variant="pills" />
      <Tabs items={TABS} variant="segmented" />
      <Tabs items={TABS} fullWidth />
      <Tabs
        scrollable
        items={Array.from({ length: 10 }, (_, i) => ({
          value: String(i),
          label: `Category ${i + 1}`,
        }))}
      />
    </>
  );
}

function AccordionDemo() {
  return (
    <>
      {(["bordered", "separated", "ghost"] as const).map((v) => (
        <Accordion
          key={v}
          variant={v}
          type={v === "separated" ? "multiple" : "single"}
        >
          <AccordionItem value="1" title={`${v}: shipping`}>
            Orders leave our warehouse within two days.
          </AccordionItem>
          <AccordionItem value="2" title="Returns" subtitle="30 days">
            Return anything unused for a full refund.
          </AccordionItem>
        </Accordion>
      ))}
    </>
  );
}

const STEPS = [
  { title: "Cart", description: "2 items" },
  { title: "Address" },
  { title: "Payment" },
  { title: "Done" },
];
function StepperDemo() {
  const [step, setStep] = useState(1);
  return (
    <>
      <Stepper
        steps={STEPS}
        activeStep={step}
        onStepChange={setStep}
        tappable
      />
      <Row>
        <Button
          title="Back"
          variant="outline"
          onPress={() => setStep((s) => Math.max(0, s - 1))}
        />
        <Button
          title="Next"
          onPress={() => setStep((s) => Math.min(STEPS.length, s + 1))}
        />
      </Row>
      <Stepper
        orientation="vertical"
        activeStep={2}
        steps={[
          { title: "Placed" },
          { title: "Payment", description: "Card declined", error: true },
          { title: "Shipping" },
          { title: "Delivered" },
        ]}
      />
    </>
  );
}

function ListItemDemo() {
  const toast = useToast();
  return (
    <Card variant="outlined">
      <ListItem
        title="Profile"
        subtitle="Name and photo"
        left={<Avatar name="Asha Rao" />}
        chevron
        divider
        onPress={() => toast.info("Profile")}
      />
      <ListItem
        title="Language"
        value="English"
        chevron
        divider
        onPress={noop}
      />
      <ListItem title="Inbox" badge={3} chevron divider onPress={noop} />
      <ListItem
        title="Wi-Fi"
        right={<Switch accessibilityLabel="Wi-Fi" />}
        divider
      />
      <ListItem title="Disabled" disabled onPress={noop} />
    </Card>
  );
}

function SearchDemo() {
  const [query, setQuery] = useState("");
  const results = FRUIT.filter((f) => f.value.includes(query.toLowerCase()));
  return (
    <>
      <SearchBar
        showCancel
        onDebouncedChange={setQuery}
        onCancel={() => setQuery("")}
        onClear={() => setQuery("")}
      />
      <SearchBar loading placeholder="Loading state" />
      {results.map((f) => (
        <ListItem key={f.value} title={f.label} divider />
      ))}
    </>
  );
}

function EmptyDemo() {
  const toast = useToast();
  return (
    <EmptyState
      icon={<Text variant="h1">∅</Text>}
      title="No orders yet"
      description="Orders you place will show up here."
      action={{ label: "Browse products", onPress: () => toast.info("Browse") }}
      secondaryAction={{
        label: "Refresh",
        onPress: () => toast.info("Refresh"),
      }}
    />
  );
}

function TooltipDemo() {
  return (
    <View style={styles.tooltips}>
      <Tooltip content="Shown above the trigger">
        <Badge label="Tap: top" />
      </Tooltip>
      <Tooltip content="Shown below the trigger" placement="bottom">
        <Badge label="Tap: bottom" />
      </Tooltip>
      <Row>
        <Tooltip content="Stays inside the left edge" variant="dark">
          <Badge label="Dark" />
        </Tooltip>
        <View style={styles.spacer} />
        <Tooltip content="Stays inside the right edge" variant="light">
          <Badge label="Light" />
        </Tooltip>
      </Row>
    </View>
  );
}

const DEMOS: Record<string, ComponentType> = {
  Button: ButtonDemo,
  Text: TextDemo,
  Input: InputDemo,
  Textarea: TextareaDemo,
  Card: CardDemo,
  Badge: BadgeDemo,
  Chip: ChipDemo,
  Avatar: AvatarDemo,
  Divider: DividerDemo,
  Checkbox: CheckboxDemo,
  RadioGroup: RadioDemo,
  Switch: SwitchDemo,
  Slider: SliderDemo,
  OTPInput: OtpDemo,
  Select: SelectDemo,
  Spinner: SpinnerDemo,
  Progress: ProgressDemo,
  Skeleton: SkeletonDemo,
  Toast: ToastDemo,
  Dialog: DialogDemo,
  BottomSheet: SheetDemo,
  Tabs: TabsDemo,
  Accordion: AccordionDemo,
  Stepper: StepperDemo,
  ListItem: ListItemDemo,
  SearchBar: SearchDemo,
  EmptyState: EmptyDemo,
  Tooltip: TooltipDemo,
};

const ALL_DEMOS: Record<string, ComponentType> = {
  ...DEMOS,
  ...NEW_DEMOS,
  ...CHART_DEMOS,
};

function Showcase() {
  const { theme, mode, isDark, setMode } = useDewixTheme();
  const [screen, setScreen] = useState<string | null>(null);
  const Demo = screen ? ALL_DEMOS[screen] : undefined;
  const modes: ColorMode[] = ["system", "light", "dark"];

  useEffect(() => {
    if (!screen) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      setScreen(null);
      return true;
    });
    return () => sub.remove();
  }, [screen]);

  return (
    <SafeAreaView
      style={[styles.flex, { backgroundColor: theme.colors.background }]}
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <View style={styles.header}>
        <Row>
          {modes.map((item) => (
            <Button
              key={item}
              title={item.toUpperCase()}
              size="sm"
              variant={mode === item ? "primary" : "outline"}
              onPress={() => setMode(item)}
            />
          ))}
        </Row>
        <Row>
          {screen ? (
            <Button
              title="‹ Back"
              variant="ghost"
              size="sm"
              onPress={() => setScreen(null)}
            />
          ) : null}
          <Text variant="h3">{screen ?? "DEWIX Native"}</Text>
        </Row>
      </View>
      <Divider />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {Demo && screen && FULL_SCREEN.has(screen) ? (
          <View style={styles.flex}>
            <Demo />
          </View>
        ) : (
          // key resets the scroll position when the screen changes
          <ScrollView
            key={screen ?? "home"}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.container}
          >
            {Demo ? (
              <Demo />
            ) : (
              Object.keys(ALL_DEMOS).map((name) => (
                <ListItem
                  key={name}
                  title={name}
                  chevron
                  divider
                  px={0}
                  onPress={() => setScreen(name)}
                />
              ))
            )}
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <DewixNativeProvider initialMode="system">
      <ToastProvider>
        <Showcase />
      </ToastProvider>
    </DewixNativeProvider>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { paddingHorizontal: 20, paddingVertical: 8, gap: 8 },
  container: { padding: 20, gap: 12, paddingBottom: 60 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
  },
  tooltips: { gap: 40, paddingTop: 60, alignItems: "center" },
  spacer: { width: 120 },
});
