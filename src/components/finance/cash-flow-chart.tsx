"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { currency } from "@/lib/finance";
import type { CashFlowChartPoint } from "@/lib/cash-flow-chart";

const seriesOrder: Record<string, number> = {
  Receitas: 0,
  Despesas: 1,
  Saldos: 2
};

function compactCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    notation: "compact",
    compactDisplay: "short",
    maximumFractionDigits: 1
  }).format(value);
}

function sortSeries(item: { value?: unknown; name?: unknown }) {
  return seriesOrder[String(item.value ?? item.name ?? "")] ?? 99;
}

export function CashFlowChart({ data }: { data: CashFlowChartPoint[] }) {
  if (!data.length) {
    return <p className="text-sm text-muted-foreground">Sem lancamentos neste periodo.</p>;
  }

  return (
    <div className="h-72 w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            minTickGap={16}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={56}
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            tickFormatter={compactCurrency}
          />
          <Tooltip
            formatter={(value) => currency(Number(value ?? 0))}
            labelFormatter={(label) => String(label)}
            itemSorter={sortSeries}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid var(--border)",
              background: "var(--card)",
              color: "var(--foreground)"
            }}
          />
          <Legend itemSorter={sortSeries} />
          <Line type="monotone" dataKey="receitas" name="Receitas" stroke="#047857" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="despesas" name="Despesas" stroke="#dc2626" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="saldos" name="Saldos" stroke="var(--foreground)" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
