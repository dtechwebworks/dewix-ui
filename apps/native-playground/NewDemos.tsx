import { useState, type ComponentType } from "react";
import { StyleSheet, View } from "react-native";
import {
  Agenda,
  Autocomplete,
  Button,
  Calendar,
  ComboBox,
  DateField,
  DatePicker,
  DateRangePicker,
  DateTimePicker,
  ListItem,
  MorphTabs,
  NumberPad,
  NumberStepper,
  OTPInput,
  PhoneNumberField,
  RangeCalendar,
  Segment,
  SwipeableRow,
  SwipeableTabs,
  Text,
  TimePicker,
  Timeline,
  TimelineItem,
  WheelPicker,
  WheelPickerGroup,
  Widget,
  useToast,
  type AgendaEvent,
} from "@dewix/native";

const CITIES = [
  "Bengaluru",
  "Chennai",
  "Delhi",
  "Hyderabad",
  "Kolkata",
  "Mumbai",
  "Pune",
].map((label) => ({ label, value: label.toLowerCase() }));
const numbers = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    value: String(i),
    label: String(i),
  }));

function WheelDemo() {
  const [kg, setKg] = useState("60");
  return (
    <>
      <Text>Weight: {kg} kg</Text>
      <WheelPickerGroup>
        <WheelPicker
          accessibilityLabel="Kilograms"
          options={numbers(150)}
          value={kg}
          onValueChange={setKg}
        />
        <WheelPicker accessibilityLabel="Grams" options={numbers(10)} />
      </WheelPickerGroup>
      <WheelPicker
        accessibilityLabel="Standalone"
        options={CITIES}
        visibleCount={3}
      />
      <Button title="Set 75 kg" variant="outline" onPress={() => setKg("75")} />
    </>
  );
}

function NumberStepperDemo() {
  return (
    <>
      <NumberStepper label="Quantity (hold to repeat)" min={0} max={50} />
      <NumberStepper
        label="Price"
        step={0.5}
        defaultValue={2}
        formatValue={(v) => `₹${v.toFixed(1)}`}
        size="lg"
      />
      <NumberStepper label="Disabled" disabled size="sm" />
    </>
  );
}

function NumberPadDemo() {
  const [pin, setPin] = useState("");
  const [amount, setAmount] = useState("");
  return (
    <>
      <OTPInput length={4} masked value={pin} editable={false} />
      <NumberPad value={pin} onValueChange={setPin} maxLength={4} />
      <Text variant="h2" align="center">
        ₹{amount || "0"}
      </Text>
      <NumberPad
        decimal
        value={amount}
        onValueChange={setAmount}
        maxLength={8}
      />
    </>
  );
}

function ComboBoxDemo() {
  const [city, setCity] = useState("");
  return (
    <>
      <ComboBox
        label="City"
        placeholder="Type to filter"
        options={CITIES}
        value={city}
        onValueChange={setCity}
      />
      <Text variant="caption">Value: {city || "none"}</Text>
    </>
  );
}

function AutocompleteDemo() {
  const [text, setText] = useState("");
  return (
    <>
      <Autocomplete
        label="Destination"
        suggestions={CITIES}
        value={text}
        onChangeText={setText}
        clearable
      />
      <Autocomplete label="Loading state" suggestions={[]} loading />
    </>
  );
}

function PhoneDemo() {
  const [meta, setMeta] = useState({ e164: "", isValid: false });
  return (
    <>
      <PhoneNumberField label="Mobile" onValueChange={(_, m) => setMeta(m)} />
      <Text variant="caption">
        {meta.e164 || "Empty"} · {meta.isValid ? "valid length" : "incomplete"}
      </Text>
    </>
  );
}

function DateFieldDemo() {
  const [date, setDate] = useState<Date | null>(null);
  return (
    <>
      <DateField
        label="Date of birth"
        value={date}
        onValueChange={setDate}
        maxDate={new Date()}
      />
      <Text variant="caption">
        {date ? date.toDateString() : "No valid date"}
      </Text>
      <DateField label="Without calendar" withCalendar={false} />
    </>
  );
}

function CalendarDemo() {
  const today = new Date();
  return (
    <>
      <Calendar
        weekStartsOn={1}
        markedDates={[today]}
        isDateDisabled={(d) => d.getDay() === 0}
      />
      <Calendar
        locale="fr-FR"
        renderDay={({ date, selected }) => (
          <Text color={selected ? "primaryForeground" : "text"}>
            {date.getDate() % 5 === 0 ? "★" : date.getDate()}
          </Text>
        )}
      />
    </>
  );
}

function RangeDemo() {
  return (
    <RangeCalendar
      weekStartsOn={1}
      isDateDisabled={(d) => d.getDate() === 15}
    />
  );
}

function PickersDemo() {
  return (
    <>
      <DatePicker label="Date" />
      <DateRangePicker label="Stay" />
      <TimePicker label="Time (24h)" />
      <TimePicker label="Time (12h, 5 min steps)" use12Hour minuteStep={5} />
      <DateTimePicker label="Date and time" use12Hour />
    </>
  );
}

function SegmentDemo() {
  const options = [
    { value: "day", label: "Day" },
    { value: "week", label: "Week" },
    { value: "month", label: "Month" },
  ];
  return (
    <>
      {(["sm", "md", "lg"] as const).map((s) => (
        <Segment key={s} size={s} options={options} />
      ))}
      <Segment
        options={[
          ...options.slice(0, 2),
          { value: "year", label: "Year", disabled: true },
        ]}
      />
    </>
  );
}

function Page({ title, position }: { title: string; position: number }) {
  return (
    <View style={styles.page}>
      <Text variant="h2">{title}</Text>
      <Text color="textMuted">Swipe sideways ({position} of 3)</Text>
    </View>
  );
}

const PAGES = ["Home", "Search", "Profile"].map((label, i) => ({
  value: label.toLowerCase(),
  label,
  content: <Page title={label} position={i + 1} />,
}));

function SwipeableTabsDemo() {
  return <SwipeableTabs items={PAGES} />;
}

function MorphTabsDemo() {
  const glyphs = ["⌂", "⌕", "☺"];
  return (
    <MorphTabs
      barPosition="bottom"
      items={PAGES.map((p, i) => ({
        ...p,
        icon: (color: string) => (
          <Text color={color} fontSize={20}>
            {glyphs[i]}
          </Text>
        ),
      }))}
    />
  );
}

const at = (dayOffset: number, hour: number, minute = 0) => {
  const now = new Date();
  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + dayOffset,
    hour,
    minute
  );
};

function AgendaDemo() {
  const toast = useToast();
  const [events, setEvents] = useState<AgendaEvent[]>([
    { id: "1", title: "Stand-up", start: at(0, 9), end: at(0, 9, 30) },
    {
      id: "2",
      title: "Design review",
      start: at(0, 10),
      end: at(0, 11, 30),
      color: "#16a34a",
    },
    {
      id: "3",
      title: "Client call",
      start: at(0, 10, 30),
      end: at(0, 11),
      color: "#d97706",
    },
    { id: "4", title: "Planning", start: at(1, 14), end: at(1, 15) },
    {
      id: "5",
      title: "Release",
      start: at(3, 11),
      end: at(3, 13),
      color: "#dc2626",
    },
  ]);
  return (
    <View style={styles.full}>
      <Text variant="caption">Long press an event to move or resize it.</Text>
      <Agenda
        events={events}
        onEventPress={(e) => toast.info(e.title)}
        onEventChange={(event, next) =>
          setEvents((all) =>
            all.map((e) => (e.id === event.id ? { ...e, ...next } : e))
          )
        }
      />
    </View>
  );
}

function WidgetDemo() {
  return (
    <>
      <Widget
        title="Revenue"
        subtitle="Last 30 days"
        action={<Button title="Export" size="sm" variant="ghost" />}
        footer={<Text variant="caption">Updated just now</Text>}
      >
        <Text variant="h1">₹4,82,000</Text>
        <Text color="success">▲ 12% vs previous period</Text>
      </Widget>
      <Widget title="Loading" loading />
    </>
  );
}

function TimelineDemo() {
  return (
    <Timeline>
      <TimelineItem
        time="09:12"
        title="Order placed"
        description="Payment received"
        colorScheme="success"
      />
      <TimelineItem time="11:40" title="Packed" icon={<Text>📦</Text>} />
      <TimelineItem time="Today" title="Out for delivery">
        <Button title="Track" size="sm" variant="outline" />
      </TimelineItem>
      <TimelineItem title="Delivered" pending />
    </Timeline>
  );
}

function SwipeRowDemo() {
  const toast = useToast();
  const [rows, setRows] = useState([
    "Invoice #104",
    "Invoice #105",
    "Invoice #106",
  ]);
  const remove = (name: string) => setRows((r) => r.filter((x) => x !== name));
  return (
    <>
      {rows.map((name) => (
        <SwipeableRow
          key={name}
          fullSwipe
          startActions={[
            {
              key: "pin",
              label: "Pin",
              colorScheme: "info",
              onPress: () => toast.info(`Pinned ${name}`),
            },
          ]}
          endActions={[
            {
              key: "archive",
              label: "Archive",
              onPress: () => toast.info(`Archived ${name}`),
            },
            {
              key: "delete",
              label: "Delete",
              colorScheme: "error",
              onPress: () => remove(name),
            },
          ]}
        >
          <ListItem title={name} subtitle="Swipe left or right" divider />
        </SwipeableRow>
      ))}
      <Button
        title="Reset"
        variant="link"
        onPress={() =>
          setRows(["Invoice #104", "Invoice #105", "Invoice #106"])
        }
      />
    </>
  );
}

export const NEW_DEMOS: Record<string, ComponentType> = {
  WheelPicker: WheelDemo,
  NumberStepper: NumberStepperDemo,
  NumberPad: NumberPadDemo,
  ComboBox: ComboBoxDemo,
  Autocomplete: AutocompleteDemo,
  PhoneNumberField: PhoneDemo,
  Segment: SegmentDemo,
  SwipeableTabs: SwipeableTabsDemo,
  MorphTabs: MorphTabsDemo,
  Calendar: CalendarDemo,
  RangeCalendar: RangeDemo,
  Pickers: PickersDemo,
  DateField: DateFieldDemo,
  Agenda: AgendaDemo,
  Widget: WidgetDemo,
  Timeline: TimelineDemo,
  SwipeableRow: SwipeRowDemo,
};

/** Screens that manage their own scrolling. */
export const FULL_SCREEN = new Set(["Agenda", "SwipeableTabs", "MorphTabs"]);

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: "center", justifyContent: "center", gap: 8 },
  full: { flex: 1, paddingHorizontal: 12 },
});
