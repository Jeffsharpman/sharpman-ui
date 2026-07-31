import {
  type ChartConfig,
  ChartContainer,
  ChartLegendContent,
  PureBarChart,
} from "./ui/chart";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "./ui/card";

const chartData = [
  { label: "Jan", visitors: 1250, sales: 320 },
  { label: "Feb", visitors: 1680, sales: 410 },
  { label: "Mar", visitors: 1420, sales: 380 },
  { label: "Apr", visitors: 1890, sales: 520 },
  { label: "May", visitors: 2100, sales: 610 },
  { label: "Jun", visitors: 2340, sales: 680 },
  { label: "Jul", visitors: 2560, sales: 740 },
];

const chartConfig = {
  visitors: {
    label: "Visitors",
    color: "hsl(var(--primary))",
  },
  sales: {
    label: "Sales",
    color: "#22c55e",
  },
} satisfies ChartConfig;

export default function BarChart() {
  return (
    <Card className="mx-auto w-full max-w-4xl">
      <CardHeader>
        <CardTitle>Website Analytics</CardTitle>
        <CardDescription>
          Monthly visitors and sales performance
        </CardDescription>
      </CardHeader>

      <CardContent>
        <ChartContainer config={chartConfig}>
          <PureBarChart data={chartData} dataKeys={["visitors", "sales"]} />

          <ChartLegendContent keys={["visitors", "sales"]} className="mt-6" />
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
