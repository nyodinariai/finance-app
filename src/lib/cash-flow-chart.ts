import type { Transaction } from "@prisma/client";
import { toNumber } from "@/lib/finance";

export type CashFlowChartPoint = {
  key: string;
  label: string;
  receitas: number;
  despesas: number;
  saldos: number;
};

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0);
}

function endOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59);
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function dayKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function buildCashFlowChart(
  transactions: Transaction[],
  start: Date,
  end: Date,
  grouping: "daily" | "monthly"
): CashFlowChartPoint[] {
  const buckets = new Map<string, { label: string; receitas: number; despesas: number }>();

  if (grouping === "daily") {
    for (let cursor = startOfDay(start); cursor <= endOfDay(end); cursor = addDays(cursor, 1)) {
      buckets.set(dayKey(cursor), {
        label: new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" }).format(cursor),
        receitas: 0,
        despesas: 0
      });
    }
  } else {
    for (
      let cursor = new Date(start.getFullYear(), start.getMonth(), 1, 12);
      cursor <= end;
      cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1, 12)
    ) {
      buckets.set(monthKey(cursor), {
        label: new Intl.DateTimeFormat("pt-BR", { month: "short" }).format(cursor),
        receitas: 0,
        despesas: 0
      });
    }
  }

  for (const transaction of transactions) {
    const key = grouping === "daily" ? dayKey(transaction.dueDate) : monthKey(transaction.dueDate);
    const bucket = buckets.get(key);
    if (!bucket) continue;

    const amount = toNumber(transaction.amount);
    if (transaction.type === "INCOME") bucket.receitas += amount;
    if (transaction.type === "EXPENSE") bucket.despesas += amount;
  }

  let saldos = 0;
  return Array.from(buckets.entries()).map(([key, bucket]) => {
    saldos += bucket.receitas - bucket.despesas;
    return {
      key,
      label: bucket.label,
      receitas: bucket.receitas,
      despesas: bucket.despesas,
      saldos
    };
  });
}
