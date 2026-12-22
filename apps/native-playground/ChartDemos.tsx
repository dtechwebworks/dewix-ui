import { useEffect, useState, type ComponentType } from "react";
import { StyleSheet, View } from "react-native";
import {
  AreaChart,
  BarChart,
  Button,
  Carousel,
  ComposedChart,
  FlipCard,
  LineChart,
  LiveChart,
  PieChart,
  RadarChart,
  RadialChart,
  Segment,
  StackedMeter,
  Text,
  type LivePoint,
} from "@dewix/native";

const SALES = [
  { month: "Jan", web: 42, app: 28, store: 18, low: 70, high: 102 },
  { month: "Feb", web: 55, app: 34, store: 22, low: 92, high: 128 },
  { month: "Mar", web: 48, app: 45, store: 20, low: 94, high: 132 },
  { month: "Apr", web: 70, app: 52, store: 26, low: 126, high: 170 },
  { month: "May", web: 63, app: 61, store: 24, low: 125, high: 176 },
  { month: "Jun", web: 82, app: 72, store: 30, low: 160, high: 214 },
].map((d) => ({ ...d, total: d.web + d.app + d.store }));

const SERIES = [
  { key: "web", label: "Web" },
  { key: "app", label: "App" },
  { key: "store", label: "Store" },
];

const SHARE = [
  { label: "Food", value: 420 },
  { label: "Travel", value: 260 },
  { label: "Bills", value: 180 },
  { label: "Other", value: 90 },
];

const rupees = (v: number) => `₹${v}k`;

function Title({ children }: { children: string }) {
  return <Text variant="label">{children}</Text>;
}

function AreaDemo() {
  return (
    <>
      <Title>Trend</Title>
      <AreaChart data={SALES} xKey="month" series={SERIES.slice(0, 2)} />
      <Title>Stacked contributions</Title>
      <AreaChart data={SALES} xKey="month" series={SERIES} stacked />
      <Title>Confidence band</Title>
      <AreaChart
        data={SALES}
        xKey="month"
        series={[{ key: "total", label: "Total" }]}
        band={{ lowerKey: "low", upperKey: "high" }}
        fillOpacity={0}
        formatY={rupees}
      />
    </>
  );
}

function LineDemo() {
  return (
    <>
      <Title>Multi-series (press and drag)</Title>
      <LineChart data={SALES} xKey="month" series={SERIES} showDots />
      <Title>Sparkline</Title>
      <LineChart data={SALES} xKey="month" series={[SERIES[0]!]} sparkline />
      <Title>Missing value and custom tooltip</Title>
      <LineChart
        data={SALES.map((d, i) => (i === 2 ? { ...d, web: null } : d))}
        xKey="month"
        series={[SERIES[0]!]}
        curve="linear"
        renderTooltip={({ label, datum }) => (
          <View style={styles.tooltip}>
            <Text color="#ffffff">
              {label}: {datum.web ?? "no data"}
            </Text>
          </View>
        )}
      />
    </>
  );
}

function BarDemo() {
  return (
    <>
      <Title>Single</Title>
      <BarChart data={SALES} xKey="month" series={[SERIES[0]!]} />
      <Title>Grouped</Title>
      <BarChart data={SALES} xKey="month" series={SERIES} />
      <Title>Stacked</Title>
      <BarChart data={SALES} xKey="month" series={SERIES} mode="stacked" />
      <Title>Horizontal</Title>
      <BarChart
        data={SALES}
        xKey="month"
        series={SERIES.slice(0, 2)}
        horizontal
        height={280}
      />
    </>
  );
}

function ComposedDemo() {
  return (
    <ComposedChart
      data={SALES}
      xKey="month"
      height={260}
      series={[
        { key: "total", label: "Total", type: "area" },
        { key: "web", label: "Web", type: "bar" },
        { key: "app", label: "App", type: "bar" },
        { key: "store", label: "Store", type: "line" },
      ]}
    />
  );
}

function PieDemo() {
  return (
    <>
      <Title>Pie (tap a slice)</Title>
      <PieChart data={SHARE} />
      <Title>Donut</Title>
      <PieChart data={SHARE} variant="donut" />
      <Title>Segmented donut</Title>
      <PieChart data={SHARE} variant="segmented" innerRadius={0.75} />
    </>
  );
}

function RadialDemo() {
  const [score, setScore] = useState(68);
  return (
    <>
      <Title>Gauge</Title>
      <RadialChart
        data={[{ label: "Score", value: score }]}
        startAngle={-135}
        endAngle={135}
        thickness={18}
        centerValue={`${score}%`}
        centerLabel="Score"
      />
      <Button
        title="Randomize"
        variant="outline"
        onPress={() => setScore(Math.round(Math.random() * 100))}
      />
      <Title>Progress rings</Title>
      <RadialChart
        data={[
          { label: "Move", value: 420, max: 600 },
          { label: "Exercise", value: 24, max: 30 },
          { label: "Stand", value: 8, max: 12 },
        ]}
      />
    </>
  );
}

function RadarDemo() {
  return (
    <RadarChart
      labelKey="skill"
      max={100}
      data={[
        { skill: "Speed", now: 80, before: 60 },
        { skill: "Quality", now: 72, before: 66 },
        { skill: "Cost", now: 55, before: 74 },
        { skill: "Support", now: 90, before: 70 },
        { skill: "Docs", now: 62, before: 40 },
        { skill: "Design", now: 78, before: 58 },
      ]}
      series={[
        { key: "now", label: "This year" },
        { key: "before", label: "Last year" },
      ]}
    />
  );
}

const beat = (time: number, value: number): LivePoint => ({
  time,
  value: Math.min(120, Math.max(55, value + (Math.random() - 0.5) * 8)),
});

function LiveDemo() {
  const [paused, setPaused] = useState(false);
  const [data, setData] = useState<LivePoint[]>(() => {
    const now = Date.now();
    const seed: LivePoint[] = [];
    for (let i = 60; i >= 0; i--) {
      seed.push(beat(now - i * 500, seed[seed.length - 1]?.value ?? 76));
    }
    return seed;
  });

  useEffect(() => {
    if (paused) return;
    const id = setInterval(
      () =>
        setData((all) => [
          ...all.slice(-120),
          beat(Date.now(), all[all.length - 1]?.value ?? 76),
        ]),
      500
    );
    return () => clearInterval(id);
  }, [paused]);

  return (
    <>
      <Title>Heart rate (press to inspect)</Title>
      <LiveChart
        data={data}
        paused={paused}
        formatValue={(v) => `${Math.round(v)}`}
      />
      <Button
        title={paused ? "Resume" : "Pause"}
        onPress={() => setPaused((p) => !p)}
      />
    </>
  );
}

function MeterDemo() {
  return (
    <>
      <StackedMeter
        label="Storage (GB)"
        total={128}
        segments={[
          { label: "Photos", value: 46 },
          { label: "Apps", value: 32 },
          { label: "Media", value: 18 },
          { label: "System", value: 12 },
        ]}
      />
      <StackedMeter label="Spend" height={20} segments={SHARE} />
    </>
  );
}

const SLIDES = ["#2563eb", "#16a34a", "#d97706", "#dc2626", "#7c3aed"];

function CarouselDemo() {
  const [index, setIndex] = useState(0);
  return (
    <>
      <Carousel
        index={index}
        onIndexChange={setIndex}
        items={SLIDES.map((color, i) => (
          <View key={color} style={[styles.slide, { backgroundColor: color }]}>
            <Text variant="h1" color="#ffffff">
              Slide {i + 1}
            </Text>
          </View>
        ))}
        renderThumbnail={(i) => (
          <View style={[styles.slide, { backgroundColor: SLIDES[i] }]}>
            <Text color="#ffffff">{i + 1}</Text>
          </View>
        )}
      />
      <Text variant="caption">Showing slide {index + 1}</Text>
    </>
  );
}

function FlipDemo() {
  const [direction, setDirection] = useState("horizontal");
  return (
    <>
      <Segment
        value={direction}
        onValueChange={setDirection}
        options={[
          { value: "horizontal", label: "Horizontal" },
          { value: "vertical", label: "Vertical" },
        ]}
      />
      <FlipCard
        direction={direction === "vertical" ? "vertical" : "horizontal"}
        front={
          <>
            <Text variant="h3" align="center">
              What is 7 × 8?
            </Text>
            <Text variant="caption" align="center">
              Tap to flip
            </Text>
          </>
        }
        back={
          <Text variant="display" align="center">
            56
          </Text>
        }
      />
    </>
  );
}

export const CHART_DEMOS: Record<string, ComponentType> = {
  FlipCard: FlipDemo,
  Carousel: CarouselDemo,
  StackedMeter: MeterDemo,
  RadialChart: RadialDemo,
  RadarChart: RadarDemo,
  PieChart: PieDemo,
  LiveChart: LiveDemo,
  LineChart: LineDemo,
  ComposedChart: ComposedDemo,
  BarChart: BarDemo,
  AreaChart: AreaDemo,
};

const styles = StyleSheet.create({
  tooltip: { backgroundColor: "#111827", padding: 8, borderRadius: 8 },
  slide: { flex: 1, alignItems: "center", justifyContent: "center" },
});
