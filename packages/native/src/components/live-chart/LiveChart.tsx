import {
  forwardRef,
  useEffect,
  useState,
  type ComponentRef,
} from "react";
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewProps,
} from "react-native";
import { Canvas, Circle, Group, Line, Path, rect, vec } from "../../utils/chart/draw";
import { formatNumber } from "../../utils/chart/common";
import {
  areaPath,
  clamp,
  linePath,
  niceTicks,
  type Curve,
} from "../../utils/chart/geometry";
import { usePlotTouch } from "../../utils/chart/usePlotTouch";
import { ThemeScope, useScopedTheme } from "../../utils/hooks";
import { boxStyle, textOverride, weight, withAlpha } from "../../utils/style";
import type {
  BoxStyleProps,
  ForwardRefComponent,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";

export interface LivePoint {
  /** Epoch milliseconds. Points must be in ascending order. */
  time: number;
  value: number;
}

export interface LiveChartProps
  extends ViewProps,
    BoxStyleProps,
    TextStyleProps {
  data: LivePoint[];
  /** Visible time span in milliseconds. */
  windowMs?: number;
  height?: number;
  /** Freezes the scrolling window. */
  paused?: boolean;
  /** Redraws per second while scrolling. */
  fps?: number;
  curve?: Curve;
  lineColor?: string;
  fill?: boolean;
  showValue?: boolean;
  yDomain?: [number, number];
  formatValue?: (value: number) => string;
  theme?: ThemeProp;
  textStyle?: StyleProp<TextStyle>;
}

const AXIS_WIDTH = 44;

export const LiveChart: ForwardRefComponent<
  LiveChartProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, LiveChartProps>(function LiveChart(
  {
    data,
    windowMs = 30000,
    height = 200,
    paused = false,
    fps = 20,
    curve = "monotone",
    lineColor,
    fill = true,
    showValue = true,
    yDomain,
    formatValue = formatNumber,
    theme: themeProp,
    textStyle,
    bg,
    borderColor,
    borderWidth,
    radius,
    elevation,
    px,
    py,
    color,
    fontSize,
    fontWeight,
    style,
    ...rest
  },
  ref
) {
  const { theme, scope } = useScopedTheme(themeProp);
  const { colors, typography } = theme;
  const [width, setWidth] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  /** Time under the finger. The window holds still while it is set. */
  const [probe, setProbe] = useState<number | null>(null);
  const running = !paused && probe === null;

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = 0;
    const tick = (stamp: number) => {
      if (stamp - last >= 1000 / fps) {
        last = stamp;
        setNow(Date.now());
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, fps]);

  const from = now - windowMs;
  const plotWidth = Math.max(0, width - AXIS_WIDTH);
  const first = data.findIndex((p) => p.time >= from);
  // one point before the window, so the line enters from the left edge
  const visible =
    first === -1
      ? data.slice(-1)
      : data.slice(Math.max(0, first - 1)).filter((p) => p.time <= now);

  const values = visible.map((p) => p.value);
  const low = values.length ? Math.min(...values) : 0;
  const high = values.length ? Math.max(...values) : 1;
  const ticks = niceTicks(yDomain?.[0] ?? low, yDomain?.[1] ?? high, 3);
  const domain = yDomain ?? [ticks[0]!, ticks[ticks.length - 1]!];
  const x = (time: number) => ((time - from) / windowMs) * plotWidth;
  const y = (value: number) =>
    height -
    8 -
    ((value - domain[0]) / (domain[1] - domain[0] || 1)) * (height - 16);

  const touch = usePlotTouch(
    (touchX) =>
      setProbe(from + (clamp(touchX, 0, plotWidth) / (plotWidth || 1)) * windowMs),
    () => setProbe(null),
    visible.length > 0
  );

  const inspected =
    probe === null
      ? undefined
      : visible.reduce<LivePoint | undefined>(
          (best, p) =>
            !best || Math.abs(p.time - probe) < Math.abs(best.time - probe)
              ? p
              : best,
          undefined
        );
  const latest = data[data.length - 1];
  const shown = inspected ?? latest;
  const tone = lineColor ?? colors.primary;
  const points = visible.map((p) => ({ x: x(p.time), y: y(p.value) }));
  const head = points[points.length - 1];
  const small = { color: colors.textMuted, fontSize: typography.fontSize.xs };

  return (
    <ThemeScope.Provider value={scope}>
      <View
        ref={ref}
        style={[
          styles.root,
          boxStyle(theme, {
            bg,
            borderColor,
            borderWidth,
            radius,
            elevation,
            px,
            py,
          }),
          style,
        ]}
        {...rest}
      >
        {showValue ? (
          <View style={styles.header}>
            <Text
              style={[
                {
                  color: colors.text,
                  fontSize: typography.fontSize.xl,
                  fontWeight: weight(typography.fontWeight.semibold),
                  fontVariant: ["tabular-nums"],
                },
                textOverride({ color, fontSize, fontWeight }),
                textStyle,
              ]}
            >
              {shown ? formatValue(shown.value) : "–"}
            </Text>
            {inspected ? (
              <Text style={small}>
                {new Date(inspected.time).toLocaleTimeString()}
              </Text>
            ) : null}
          </View>
        ) : null}
        <View
          style={{ height }}
          onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        >
          {width > 0 ? (
            <Canvas style={{ width, height }}>
              {ticks.map((t) => (
                <Line
                  key={t}
                  p1={vec(0, y(t))}
                  p2={vec(plotWidth, y(t))}
                  color={colors.border}
                  strokeWidth={1}
                />
              ))}
              <Group clip={rect(0, 0, plotWidth, height)}>
                {fill && points.length > 1 ? (
                  <Path
                    path={areaPath(
                      points.map((p) => ({
                        x: p.x,
                        top: p.y,
                        bottom: height,
                      })),
                      curve
                    )}
                    color={tone}
                    step={4}
                    fade={{
                      top: 0,
                      bottom: height,
                      from: 0.24,
                      to: 0.02,
                      bands: 3,
                    }}
                  />
                ) : null}
                <Path
                  path={linePath(points, curve)}
                  color={tone}
                  style="stroke"
                  strokeWidth={2}
                  strokeJoin="round"
                  strokeCap="round"
                />
              </Group>
              {inspected ? (
                <>
                  <Line
                    p1={vec(x(inspected.time), 0)}
                    p2={vec(x(inspected.time), height)}
                    color={colors.textMuted}
                    strokeWidth={1}
                  />
                  <Circle
                    cx={x(inspected.time)}
                    cy={y(inspected.value)}
                    r={5}
                    color={tone}
                  />
                </>
              ) : head && head.x >= 0 ? (
                <>
                  <Circle
                    cx={head.x}
                    cy={head.y}
                    r={8}
                    color={withAlpha(tone, 0.25)}
                  />
                  <Circle cx={head.x} cy={head.y} r={4} color={tone} />
                </>
              ) : null}
            </Canvas>
          ) : null}
          {width > 0
            ? ticks.map((t) => (
                <Text
                  key={t}
                  numberOfLines={1}
                  style={[
                    small,
                    styles.tick,
                    { left: plotWidth + 6, top: y(t) - 8 },
                  ]}
                >
                  {formatValue(t)}
                </Text>
              ))
            : null}
          <View
            {...touch}
            accessible
            accessibilityRole="image"
            accessibilityLabel={
              latest
                ? `Live chart, latest ${formatValue(latest.value)}`
                : "Live chart, waiting for data"
            }
            style={[StyleSheet.absoluteFill, { right: AXIS_WIDTH }]}
          />
        </View>
      </View>
    </ThemeScope.Provider>
  );
});

const styles = StyleSheet.create({
  root: { alignSelf: "stretch", gap: 8 },
  header: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
  },
  tick: { position: "absolute", width: AXIS_WIDTH - 6 },
});
