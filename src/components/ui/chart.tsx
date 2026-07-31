"use client";

import {
  forwardRef,
  createContext,
  useContext,
  useId,
  useState,
  useMemo,
  type HTMLAttributes,
  type ReactNode,
  type ComponentType,
} from "react";

/**
 * Utility function to merge class names dynamically.
 */
function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/* =============================================================================
   TYPES & CONTEXT SETUP
============================================================================= */

const THEMES = { light: "", dark: ".dark" } as const;

export type ChartConfig = {
  [k in string]: {
    label?: ReactNode;
    icon?: ComponentType;
  } & (
    | { color?: string; theme?: never }
    | { color?: never; theme: Record<keyof typeof THEMES, string> }
  );
};

interface ChartContextProps {
  config: ChartConfig;
}

const ChartContext = createContext<ChartContextProps | null>(null);

function useChart() {
  const context = useContext(ChartContext);
  if (!context) {
    throw new Error("useChart must be used within a <ChartContainer />");
  }
  return context;
}

/* =============================================================================
   1. ROOT CONTAINER & STYLE INJECTOR
============================================================================= */

export interface ChartContainerProps extends HTMLAttributes<HTMLDivElement> {
  config: ChartConfig;
  children: ReactNode;
}

/**
 * ChartContainer Component
 * Inject dynamic CSS theme variables scoped to the chart instance.
 */
const ChartContainer = forwardRef<HTMLDivElement, ChartContainerProps>(
  ({ id, className, children, config, ...props }, ref) => {
    const uniqueId = useId();
    const chartId = `chart-${id || uniqueId.replace(/:/g, "")}`;

    return (
      <ChartContext.Provider value={{ config }}>
        <div
          ref={ref}
          data-chart={chartId}
          className={cn(
            "relative flex aspect-video w-full flex-col justify-center text-xs text-foreground",
            className,
          )}
          {...props}
        >
          <ChartStyle id={chartId} config={config} />
          {children}
        </div>
      </ChartContext.Provider>
    );
  },
);
ChartContainer.displayName = "ChartContainer";

/**
 * ChartStyle Component
 * Injects dynamic scoped CSS variables into a style element for theme toggles.
 */
const ChartStyle = ({ id, config }: { id: string; config: ChartConfig }) => {
  const colorConfig = Object.entries(config).filter(
    ([, itemConfig]) => itemConfig.theme || itemConfig.color,
  );

  if (!colorConfig.length) return null;

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: Object.entries(THEMES)
          .map(
            ([theme, prefix]) => `
${prefix} [data-chart=${id}] {
${colorConfig
  .map(([key, itemConfig]) => {
    const color =
      itemConfig.theme?.[theme as keyof typeof itemConfig.theme] ||
      itemConfig.color;
    return color ? `  --color-${key}: ${color};` : null;
  })
  .filter(Boolean)
  .join("\n")}
}
`,
          )
          .join("\n"),
      }}
    />
  );
};

/* =============================================================================
   2. TOOLTIP COMPONENTS
============================================================================= */

export interface ChartTooltipItem {
  key: string;
  name: string;
  value: number;
  color?: string;
}

export interface ChartTooltipContentProps extends HTMLAttributes<HTMLDivElement> {
  active?: boolean;
  payload?: ChartTooltipItem[];
  label?: string;
  hideLabel?: boolean;
  hideIndicator?: boolean;
  indicator?: "line" | "dot" | "dashed";
  nameKey?: string;
}

/**
 * ChartTooltipContent
 * Floating overlay presenting active values, indicators, and configuration labels.
 */
const ChartTooltipContent = forwardRef<
  HTMLDivElement,
  ChartTooltipContentProps
>(
  (
    {
      active = true,
      payload = [],
      label,
      className,
      indicator = "dot",
      hideLabel = false,
      hideIndicator = false,
      ...props
    },
    ref,
  ) => {
    const { config } = useChart();

    if (!active || !payload.length) return null;

    return (
      <div
        ref={ref}
        className={cn(
          "grid min-w-32 items-start gap-1.5 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl",
          className,
        )}
        {...props}
      >
        {!hideLabel && label && (
          <div className="font-medium text-foreground">{label}</div>
        )}
        <div className="grid gap-1.5">
          {payload.map((item) => {
            const itemConfig = config[item.key];
            const indicatorColor =
              item.color || `var(--color-${item.key})` || "currentColor";
            const Icon = itemConfig?.icon;

            return (
              <div
                key={item.key}
                className={cn(
                  "flex w-full items-center gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5 [&>svg]:text-muted-foreground",
                )}
              >
                {Icon ? (
                  <Icon />
                ) : (
                  !hideIndicator && (
                    <div
                      className={cn(
                        "shrink-0 rounded-xs",
                        indicator === "dot" ? "h-2.5 w-2.5" : undefined,
                        indicator === "line" ? "h-3 w-1" : undefined,
                        indicator === "dashed"
                          ? "h-3 w-0 border-[1.5px] border-dashed bg-transparent"
                          : undefined,
                      )}
                      style={{
                        backgroundColor:
                          indicator !== "dashed" ? indicatorColor : undefined,
                        borderColor:
                          indicator === "dashed" ? indicatorColor : undefined,
                      }}
                    />
                  )
                )}
                <div className="flex flex-1 items-center justify-between gap-4 leading-none">
                  <span className="text-muted-foreground">
                    {itemConfig?.label || item.name}
                  </span>
                  <span className="font-mono font-medium tabular-nums text-foreground">
                    {item.value.toLocaleString()}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  },
);
ChartTooltipContent.displayName = "ChartTooltipContent";

/* =============================================================================
   3. LEGEND COMPONENTS
============================================================================= */

export interface ChartLegendContentProps extends HTMLAttributes<HTMLDivElement> {
  keys?: string[];
  hideIcon?: boolean;
}

/**
 * ChartLegendContent
 * Legend listing data series keys and colored indicators mapped to ChartConfig.
 */
const ChartLegendContent = forwardRef<HTMLDivElement, ChartLegendContentProps>(
  ({ className, keys, hideIcon = false, ...props }, ref) => {
    const { config } = useChart();
    const activeKeys = keys || Object.keys(config);

    if (!activeKeys.length) return null;

    return (
      <div
        ref={ref}
        className={cn(
          "flex flex-wrap items-center justify-center gap-4 pt-3",
          className,
        )}
        {...props}
      >
        {activeKeys.map((key) => {
          const itemConfig = config[key];
          if (!itemConfig) return null;
          const Icon = itemConfig.icon;

          return (
            <div
              key={key}
              className="flex items-center gap-1.5 text-xs [&>svg]:h-3 [&>svg]:w-3 [&>svg]:text-muted-foreground"
            >
              {Icon && !hideIcon ? (
                <Icon />
              ) : (
                <div
                  className="h-2 w-2 shrink-0 rounded-xs"
                  style={{
                    backgroundColor: `var(--color-${key})`,
                  }}
                />
              )}
              <span className="text-muted-foreground">
                {itemConfig.label || key}
              </span>
            </div>
          );
        })}
      </div>
    );
  },
);
ChartLegendContent.displayName = "ChartLegendContent";

/* =============================================================================
   4. NATIVE SVG RENDERERS (BAR, LINE, AREA, DONUT)
============================================================================= */

export interface PureChartDataItem {
  label: string;
  [key: string]: string | number;
}

export interface PureBarChartProps extends HTMLAttributes<SVGSVGElement> {
  data: PureChartDataItem[];
  dataKeys: string[];
  height?: number;
  showGrid?: boolean;
}

/**
 * PureBarChart Component
 * Pure SVG Bar Chart renderer.
 */
export const PureBarChart = ({
  data,
  dataKeys,
  height = 240,
  showGrid = true,
  className,
  ...props
}: PureBarChartProps) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const maxValue = useMemo(() => {
    let max = 0;
    data.forEach((d) => {
      dataKeys.forEach((key) => {
        const val = Number(d[key]) || 0;
        if (val > max) max = val;
      });
    });
    return max || 1;
  }, [data, dataKeys]);

  const padding = { top: 20, right: 20, bottom: 30, left: 40 };
  const chartWidth = 500;
  const innerWidth = chartWidth - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;

  const groupWidth = innerWidth / data.length;
  const barWidth = Math.max(4, (groupWidth * 0.6) / dataKeys.length);

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${chartWidth} ${height}`}
        className={cn("w-full h-auto overflow-visible", className)}
        {...props}
      >
        {/* Y-Axis Grid Lines */}
        {showGrid &&
          [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = padding.top + innerHeight * (1 - ratio);
            return (
              <line
                key={ratio}
                x1={padding.left}
                y1={y}
                x2={chartWidth - padding.right}
                y2={y}
                className="stroke-border/40"
                strokeDasharray="3 3"
              />
            );
          })}

        {/* Bars */}
        {data.map((item, index) => {
          const groupX = padding.left + index * groupWidth + groupWidth * 0.2;

          return (
            <g
              key={index}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="cursor-pointer"
            >
              {dataKeys.map((key, keyIndex) => {
                const val = Number(item[key]) || 0;
                const barHeight = (val / maxValue) * innerHeight;
                const x = groupX + keyIndex * barWidth;
                const y = padding.top + innerHeight - barHeight;

                return (
                  <rect
                    key={key}
                    x={x}
                    y={y}
                    width={barWidth - 2}
                    height={Math.max(0, barHeight)}
                    rx={3}
                    style={{ fill: `var(--color-${key})` }}
                    className="transition-all duration-200 hover:opacity-80"
                  />
                );
              })}

              {/* X-Axis Labels */}
              <text
                x={groupX + (dataKeys.length * barWidth) / 2}
                y={height - 8}
                textAnchor="middle"
                className="fill-muted-foreground text-[10px]"
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Dynamic Hover Tooltip */}
      {hoveredIndex !== null && (
        <div
          className="absolute z-10 -translate-x-1/2 pointer-events-none transition-all duration-150"
          style={{
            left: `${
              ((padding.left + hoveredIndex * groupWidth + groupWidth / 2) /
                chartWidth) *
              100
            }%`,
            top: `10%`,
          }}
        >
          <ChartTooltipContent
            label={data[hoveredIndex].label}
            payload={dataKeys.map((key) => ({
              key,
              name: key,
              value: Number(data[hoveredIndex][key]) || 0,
            }))}
          />
        </div>
      )}
    </div>
  );
};

export interface PureLineChartProps extends HTMLAttributes<SVGSVGElement> {
  data: PureChartDataItem[];
  dataKeys: string[];
  height?: number;
  showGrid?: boolean;
}

/**
 * PureLineChart Component
 * Pure SVG Line/Area Chart renderer.
 */
export const PureLineChart = ({
  data,
  dataKeys,
  height = 240,
  showGrid = true,
  className,
  ...props
}: PureLineChartProps) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const maxValue = useMemo(() => {
    let max = 0;
    data.forEach((d) => {
      dataKeys.forEach((key) => {
        const val = Number(d[key]) || 0;
        if (val > max) max = val;
      });
    });
    return max || 1;
  }, [data, dataKeys]);

  const padding = { top: 20, right: 20, bottom: 30, left: 40 };
  const chartWidth = 500;
  const innerWidth = chartWidth - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;

  const getX = (index: number) =>
    padding.left + (index / Math.max(1, data.length - 1)) * innerWidth;

  const getY = (val: number) =>
    padding.top + innerHeight - (val / maxValue) * innerHeight;

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${chartWidth} ${height}`}
        className={cn("w-full h-auto overflow-visible", className)}
        {...props}
      >
        {/* Grid lines */}
        {showGrid &&
          [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = padding.top + innerHeight * (1 - ratio);
            return (
              <line
                key={ratio}
                x1={padding.left}
                y1={y}
                x2={chartWidth - padding.right}
                y2={y}
                className="stroke-border/40"
                strokeDasharray="3 3"
              />
            );
          })}

        {/* Lines */}
        {dataKeys.map((key) => {
          const points = data
            .map((item, i) => `${getX(i)},${getY(Number(item[key]) || 0)}`)
            .join(" ");

          return (
            <g key={key}>
              <polyline
                fill="none"
                stroke={`var(--color-${key})`}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={points}
              />
              {data.map((item, i) => (
                <circle
                  key={i}
                  cx={getX(i)}
                  cy={getY(Number(item[key]) || 0)}
                  r={hoveredIndex === i ? 5 : 3}
                  className="transition-all duration-150"
                  style={{ fill: `var(--color-${key})` }}
                />
              ))}
            </g>
          );
        })}

        {/* X Labels & Hover Triggers */}
        {data.map((item, i) => (
          <g
            key={i}
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
            className="cursor-pointer"
          >
            <rect
              x={getX(i) - innerWidth / data.length / 2}
              y={padding.top}
              width={innerWidth / data.length}
              height={innerHeight}
              fill="transparent"
            />
            <text
              x={getX(i)}
              y={height - 8}
              textAnchor="middle"
              className="fill-muted-foreground text-[10px]"
            >
              {item.label}
            </text>
          </g>
        ))}
      </svg>

      {/* Tooltip Overlay */}
      {hoveredIndex !== null && (
        <div
          className="absolute z-10 -translate-x-1/2 pointer-events-none transition-all duration-150"
          style={{
            left: `${(getX(hoveredIndex) / chartWidth) * 100}%`,
            top: `10%`,
          }}
        >
          <ChartTooltipContent
            label={data[hoveredIndex].label}
            payload={dataKeys.map((key) => ({
              key,
              name: key,
              value: Number(data[hoveredIndex][key]) || 0,
            }))}
          />
        </div>
      )}
    </div>
  );
};

/* =============================================================================
   EXPORTS
============================================================================= */

export { ChartContainer, ChartTooltipContent, ChartLegendContent, ChartStyle };

/* =============================================================================
   IMPLEMENTATION GUIDE & EXAMPLES
=============================================================================

---------------------------------------------------------
WHEN TO USE
---------------------------------------------------------
✔ Rendering lightweight, responsive charts (Bar, Line) without heavy third-party bundles.
✔ Customizing dashboard metrics with CSS variables that toggle seamlessly in light & dark modes.
✔ Creating clean tooltip and legend layouts aligned with shadcn/ui aesthetic guidelines.

---------------------------------------------------------
HOW TO USE (Usage Examples)
---------------------------------------------------------

Example 1: Pure SVG Bar Chart
---------------------------------------------------------
import {
  ChartConfig,
  ChartContainer,
  ChartLegendContent,
  PureBarChart,
} from "@/components/ui/chart";

const chartData = [
  { label: "Jan", desktop: 186, mobile: 80 },
  { label: "Feb", desktop: 305, mobile: 200 },
  { label: "Mar", desktop: 237, mobile: 120 },
  { label: "Apr", desktop: 73, mobile: 190 },
  { label: "May", desktop: 209, mobile: 130 },
];

const chartConfig = {
  desktop: {
    label: "Desktop",
    color: "hsl(var(--primary))",
  },
  mobile: {
    label: "Mobile",
    color: "#a855f7",
  },
} satisfies ChartConfig;

export function BarChartExample() {
  return (
    <ChartContainer config={chartConfig} className="max-w-md mx-auto">
      <PureBarChart data={chartData} dataKeys={["desktop", "mobile"]} />
      <ChartLegendContent keys={["desktop", "mobile"]} />
    </ChartContainer>
  );
}

Example 2: Pure SVG Line Chart
---------------------------------------------------------
import {
  ChartConfig,
  ChartContainer,
  ChartLegendContent,
  PureLineChart,
} from "@/components/ui/chart";

const lineData = [
  { label: "Mon", revenue: 400 },
  { label: "Tue", revenue: 700 },
  { label: "Wed", revenue: 550 },
  { label: "Thu", revenue: 900 },
  { label: "Fri", revenue: 820 },
];

const lineConfig = {
  revenue: {
    label: "Revenue ($)",
    color: "#22c55e",
  },
} satisfies ChartConfig;

export function LineChartExample() {
  return (
    <ChartContainer config={lineConfig} className="max-w-md mx-auto">
      <PureLineChart data={lineData} dataKeys={["revenue"]} />
      <ChartLegendContent keys={["revenue"]} />
    </ChartContainer>
  );
}
*/
