import { prisma } from "@/lib/prisma";
import type { Account, Category, CreditCard, Debt, Prisma } from "@prisma/client";
import { currency, dateInputValue, shortDate, toNumber } from "@/lib/finance";
import { PageHeader, SectionCard } from "@/components/finance/common";
import { TransactionEditDialog, TransactionForm, TransactionsTable } from "@/components/finance/forms";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SelectInput } from "@/components/finance/select";
import { Field } from "@/components/finance/field";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus } from "lucide-react";

export const dynamic = "force-dynamic";

type CashFlowGrouping = "daily" | "weekly" | "monthly" | "yearly";

type CashFlowPeriod = {
  key: string;
  label: string;
  start: Date;
  end: Date;
};

type CashFlowTransaction = Prisma.TransactionGetPayload<{
  include: { account: true; category: true; creditCard: true; debt: true };
}>;

type CashFlowRow = {
  group: string;
  category: string;
  transactionsByPeriod: Map<string, CashFlowTransaction[]>;
  values: Map<string, number>;
  total: number;
};

type CashFlowGroup = {
  group: string;
  rows: CashFlowRow[];
  transactionsByPeriod: Map<string, CashFlowTransaction[]>;
  values: Map<string, number>;
  total: number;
};

function singleParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function parseDateParam(value: string | string[] | undefined, fallback: Date) {
  const param = singleParam(value);
  if (!param) return fallback;

  const parsed = new Date(`${param}T12:00:00`);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

function parseGrouping(value: string | string[] | undefined): CashFlowGrouping {
  const param = singleParam(value);
  if (param === "daily" || param === "weekly" || param === "monthly" || param === "yearly") return param;
  return "monthly";
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0);
}

function endOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59);
}

function addDays(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12);
}

function addMonths(date: Date, months: number) {
  return new Date(date.getFullYear(), date.getMonth() + months, 1, 12);
}

function weekStart(date: Date) {
  const day = date.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  return startOfDay(addDays(date, mondayOffset));
}

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function periodKey(date: Date, grouping: CashFlowGrouping) {
  if (grouping === "daily") return dateKey(date);
  if (grouping === "weekly") return dateKey(weekStart(date));
  if (grouping === "monthly") return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  return String(date.getFullYear());
}

function shortPeriodDate(date: Date) {
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" }).format(date);
}

function buildPeriods(startDate: Date, endDate: Date, grouping: CashFlowGrouping): CashFlowPeriod[] {
  const periods: CashFlowPeriod[] = [];
  const rangeStart = startOfDay(startDate);
  const rangeEnd = endOfDay(endDate);

  if (grouping === "daily") {
    for (let cursor = rangeStart; cursor <= rangeEnd; cursor = addDays(cursor, 1)) {
      periods.push({
        key: periodKey(cursor, grouping),
        label: shortPeriodDate(cursor),
        start: startOfDay(cursor),
        end: endOfDay(cursor)
      });
    }
    return periods;
  }

  if (grouping === "weekly") {
    for (let cursor = weekStart(rangeStart); cursor <= rangeEnd; cursor = addDays(cursor, 7)) {
      periods.push({
        key: periodKey(cursor, grouping),
        label: `Sem. ${shortPeriodDate(cursor)}`,
        start: startOfDay(cursor),
        end: endOfDay(addDays(cursor, 6))
      });
    }
    return periods;
  }

  if (grouping === "monthly") {
    for (let cursor = new Date(rangeStart.getFullYear(), rangeStart.getMonth(), 1, 12); cursor <= rangeEnd; cursor = addMonths(cursor, 1)) {
      periods.push({
        key: periodKey(cursor, grouping),
        label: new Intl.DateTimeFormat("pt-BR", { month: "short", year: "2-digit" }).format(cursor),
        start: new Date(cursor.getFullYear(), cursor.getMonth(), 1, 0, 0, 0),
        end: new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0, 23, 59, 59)
      });
    }
    return periods;
  }

  for (let year = rangeStart.getFullYear(); year <= rangeEnd.getFullYear(); year += 1) {
    periods.push({
      key: String(year),
      label: String(year),
      start: new Date(year, 0, 1, 0, 0, 0),
      end: new Date(year, 11, 31, 23, 59, 59)
    });
  }
  return periods;
}

function signedCashFlowAmount(transaction: CashFlowTransaction) {
  const amount = toNumber(transaction.amount);
  if (transaction.type === "INCOME") return amount;
  if (transaction.type === "EXPENSE") return -amount;
  return 0;
}

function categoryGroup(category: Category | null) {
  return category?.group || "Sem grupo";
}

function categoryName(category: Category | null) {
  return category?.name || "Sem categoria";
}

function emptyPeriodValues(periods: CashFlowPeriod[]) {
  return new Map(periods.map((period) => [period.key, 0]));
}

function sumPeriodValues(values: Map<string, number>) {
  return Array.from(values.values()).reduce((sum, value) => sum + value, 0);
}

function groupCashFlowRows(rows: CashFlowRow[]) {
  const groups = new Map<string, CashFlowGroup>();

  for (const row of rows) {
    const group = groups.get(row.group) ?? {
      group: row.group,
      rows: [],
      transactionsByPeriod: new Map(Array.from(row.transactionsByPeriod.keys()).map((key) => [key, []])),
      values: new Map(Array.from(row.values.keys()).map((key) => [key, 0])),
      total: 0
    };

    group.rows.push(row);
    group.total += row.total;
    for (const [key, value] of row.values) {
      group.values.set(key, (group.values.get(key) ?? 0) + value);
    }
    for (const [key, transactions] of row.transactionsByPeriod) {
      group.transactionsByPeriod.set(key, [...(group.transactionsByPeriod.get(key) ?? []), ...transactions]);
    }
    groups.set(row.group, group);
  }

  return Array.from(groups.values()).sort((a, b) => a.group.localeCompare(b.group, "pt-BR"));
}

function buildCashFlowRows(transactions: CashFlowTransaction[], periods: CashFlowPeriod[], grouping: CashFlowGrouping) {
  const incomeRows = new Map<string, CashFlowRow>();
  const expenseRows = new Map<string, CashFlowRow>();
  const incomeTotals = emptyPeriodValues(periods);
  const expenseTotals = emptyPeriodValues(periods);
  const resultTotals = emptyPeriodValues(periods);

  for (const transaction of transactions) {
    const amount = signedCashFlowAmount(transaction);
    if (amount === 0) continue;

    const group = categoryGroup(transaction.category);
    const category = categoryName(transaction.category);
    const rowKey = `${group}:${category}`;
    const targetRows = amount > 0 ? incomeRows : expenseRows;
    const targetTotals = amount > 0 ? incomeTotals : expenseTotals;
    const displayAmount = Math.abs(amount);
    const row = targetRows.get(rowKey) ?? {
      group,
      category,
      transactionsByPeriod: new Map(periods.map((period) => [period.key, []])),
      values: emptyPeriodValues(periods),
      total: 0
    };
    const key = periodKey(transaction.dueDate, grouping);

    row.transactionsByPeriod.set(key, [...(row.transactionsByPeriod.get(key) ?? []), transaction]);
    row.values.set(key, (row.values.get(key) ?? 0) + displayAmount);
    row.total += displayAmount;
    targetTotals.set(key, (targetTotals.get(key) ?? 0) + displayAmount);
    resultTotals.set(key, (resultTotals.get(key) ?? 0) + amount);
    targetRows.set(rowKey, row);
  }

  const byCategory = (a: CashFlowRow, b: CashFlowRow) => {
    const groupCompare = a.group.localeCompare(b.group, "pt-BR");
    return groupCompare || a.category.localeCompare(b.category, "pt-BR");
  };
  const incomeRowsList = Array.from(incomeRows.values()).sort(byCategory);
  const expenseRowsList = Array.from(expenseRows.values()).sort(byCategory);

  return {
    incomeRows: incomeRowsList,
    expenseRows: expenseRowsList,
    incomeGroups: groupCashFlowRows(incomeRowsList),
    expenseGroups: groupCashFlowRows(expenseRowsList),
    incomeTotals,
    expenseTotals,
    resultTotals,
    incomeTotal: sumPeriodValues(incomeTotals),
    expenseTotal: sumPeriodValues(expenseTotals),
    grandTotal: sumPeriodValues(resultTotals)
  };
}

function moneyClass(value: number, tone: "positive" | "negative" | "result" = "result") {
  const column = "min-w-32 text-right tabular-nums";
  if ((tone === "positive" && value > 0) || (tone === "result" && value > 0)) return `${column} font-semibold text-emerald-600`;
  if ((tone === "negative" && value > 0) || value < 0) return `${column} font-semibold text-destructive`;
  return column;
}

function CashFlowValueDialog({
  accounts,
  categories,
  creditCards,
  debts,
  label,
  tone,
  transactions,
  value
}: {
  accounts: Account[];
  categories: Category[];
  creditCards: CreditCard[];
  debts: Debt[];
  label: string;
  tone: "positive" | "negative";
  transactions: CashFlowTransaction[];
  value: number;
}) {
  if (!value || !transactions.length) return <>{value ? currency(value) : "-"}</>;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className={`w-full bg-transparent p-0 text-right underline underline-offset-4 ${moneyClass(value, tone)}`} type="button">{currency(value)}</button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{label}</DialogTitle>
          <DialogDescription>
            Lancamentos feitos neste periodo.
          </DialogDescription>
        </DialogHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Descricao</TableHead>
              <TableHead>Conta</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Acoes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((transaction) => (
              <TableRow key={transaction.id}>
                <TableCell>{shortDate(transaction.dueDate)}</TableCell>
                <TableCell><strong>{transaction.description}</strong></TableCell>
                <TableCell>{transaction.account?.name ?? "-"}</TableCell>
                <TableCell className={transaction.type === "EXPENSE" ? "text-right font-semibold text-destructive tabular-nums" : "text-right font-semibold text-emerald-600 tabular-nums"}>{currency(toNumber(transaction.amount))}</TableCell>
                <TableCell>
                  <TransactionEditDialog
                    accounts={accounts}
                    categories={categories}
                    creditCards={creditCards}
                    debts={debts}
                    showDelete
                    transaction={transaction}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DialogContent>
    </Dialog>
  );
}

function CashFlowGroupDetails({
  accounts,
  categories,
  creditCards,
  debts,
  group,
  periods,
  tone
}: {
  accounts: Account[];
  categories: Category[];
  creditCards: CreditCard[];
  debts: Debt[];
  group: CashFlowGroup;
  periods: CashFlowPeriod[];
  tone: "positive" | "negative";
}) {
  return (
    <TableRow>
      <TableCell colSpan={periods.length + 2}>
        <details className="grid min-w-max" open>
          <summary
            className="relative grid min-h-11 cursor-pointer list-none items-center gap-2.5 pl-6 [&::-webkit-details-marker]:hidden before:absolute before:top-1/2 before:left-1 before:-translate-y-1/2 before:text-muted-foreground before:content-['▸'] open:before:content-['▾']"
            style={{ gridTemplateColumns: `minmax(220px, 1fr) repeat(${periods.length + 1}, minmax(132px, max-content))` }}
          >
            <strong className="inline-flex items-center gap-2 before:size-2 before:rounded-full before:bg-primary before:content-['']">{group.group}</strong>
            {periods.map((period) => {
              const value = group.values.get(period.key) ?? 0;
              return (
                <span className={moneyClass(value, tone)} key={period.key}>
                  <CashFlowValueDialog
                    accounts={accounts}
                    categories={categories}
                    creditCards={creditCards}
                    debts={debts}
                    label={`${group.group} - ${period.label}`}
                    tone={tone}
                    transactions={group.transactionsByPeriod.get(period.key) ?? []}
                    value={value}
                  />
                </span>
              );
            })}
            <span className={moneyClass(group.total, tone)}>{group.total ? currency(group.total) : "-"}</span>
          </summary>
          <div className="mt-1 border-t">
            {group.rows.map((row) => (
              <div
                className="grid min-h-12 items-center gap-2.5 border-b"
                key={`${group.group}-${row.category}`}
                style={{ gridTemplateColumns: `minmax(220px, 1fr) repeat(${periods.length + 1}, minmax(132px, max-content))` }}
              >
                <strong className="pl-10">{row.category}</strong>
                {periods.map((period) => {
                  const value = row.values.get(period.key) ?? 0;
                  return (
                    <span className="min-w-32 text-right tabular-nums" key={period.key}>
                      <CashFlowValueDialog
                        accounts={accounts}
                        categories={categories}
                        creditCards={creditCards}
                        debts={debts}
                        label={`${group.group} > ${row.category} - ${period.label}`}
                        tone={tone}
                        transactions={row.transactionsByPeriod.get(period.key) ?? []}
                        value={value}
                      />
                    </span>
                  );
                })}
                <span className={moneyClass(row.total, tone)}>
                  {row.total ? currency(row.total) : "-"}
                </span>
              </div>
            ))}
          </div>
        </details>
      </TableCell>
    </TableRow>
  );
}

export default async function CashFlowPage({
  searchParams
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const now = new Date();
  const startDate = parseDateParam(params?.startDate, new Date(now.getFullYear(), 0, 1, 12));
  const endDate = parseDateParam(params?.endDate, new Date(now.getFullYear(), 11, 31, 12));
  const grouping = parseGrouping(params?.grouping);
  const rangeStart = startOfDay(startDate);
  const rangeEnd = endOfDay(endDate);

  const [accounts, categories, creditCards, debts, transactions] = await Promise.all([
    prisma.account.findMany({ orderBy: { name: "asc" } }),
    prisma.category.findMany({ orderBy: [{ type: "asc" }, { group: "asc" }, { name: "asc" }] }),
    prisma.creditCard.findMany({ orderBy: { name: "asc" } }),
    prisma.debt.findMany({ orderBy: { description: "asc" } }),
    prisma.transaction.findMany({
      where: {
        dueDate: {
          gte: rangeStart,
          lte: rangeEnd
        }
      },
      include: { account: true, category: true, creditCard: true, debt: true },
      orderBy: { dueDate: "desc" }
    })
  ]);
  const periods = buildPeriods(startDate, endDate, grouping);
  const cashFlow = buildCashFlowRows(transactions, periods, grouping);

  return (
    <div className="flex w-full min-w-0 flex-col gap-6 p-4 md:p-6">
      <PageHeader
        eyebrow="Fluxo de caixa"
        title="Lancamentos"
        description="Registre, edite e exclua receitas, despesas e transferencias."
        action={(
          <Dialog>
            <DialogTrigger asChild>
              <Button><Plus size={16} /> Novo lancamento</Button>
            </DialogTrigger>
            <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
              <DialogHeader>
                <DialogTitle>Novo lancamento</DialogTitle>
                <DialogDescription>
                  Cadastre uma receita, despesa ou transferencia no fluxo de caixa.
                </DialogDescription>
              </DialogHeader>
              <TransactionForm accounts={accounts} categories={categories} creditCards={creditCards} debts={debts} />
            </DialogContent>
          </Dialog>
        )}
      />
      <div className="grid min-w-0 gap-4">
        <SectionCard title="Filtro do fluxo" description="Escolha o intervalo e a forma de exibicao das colunas.">
          <form action="/fluxo" className="flex flex-wrap items-end gap-3">
            <Field>Data inicial<Input name="startDate" type="date" defaultValue={dateInputValue(rangeStart)} /></Field>
            <Field>Data final<Input name="endDate" type="date" defaultValue={dateInputValue(rangeEnd)} /></Field>
            <Field>Exibicao
              <SelectInput name="grouping" defaultValue={grouping}>
                <option value="daily">Diario</option>
                <option value="weekly">Semanal</option>
                <option value="monthly">Mensal</option>
                <option value="yearly">Anual</option>
              </SelectInput>
            </Field>
            <div className="flex flex-wrap gap-2">
              <Button type="submit">Filtrar</Button>
            </div>
          </form>
        </SectionCard>

        <SectionCard title="Fluxo por categoria" description="Categorias nas linhas e periodos nas colunas. Receitas positivas, despesas negativas.">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="sticky left-0 z-10 min-w-56 bg-card">Categoria</TableHead>
                {periods.map((period) => (
                  <TableHead className="min-w-32 text-right tabular-nums" key={period.key}>{period.label}</TableHead>
                ))}
                <TableHead className="min-w-32 text-right tabular-nums">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cashFlow.incomeRows.length || cashFlow.expenseRows.length ? (
                <>
                  <TableRow className="bg-muted/60">
                    <TableCell className="sticky left-0 z-10 min-w-56 bg-card"><strong>Entradas</strong></TableCell>
                    <TableCell colSpan={periods.length + 1} />
                  </TableRow>
                  {cashFlow.incomeGroups.map((group) => (
                    <CashFlowGroupDetails
                      accounts={accounts}
                      categories={categories}
                      creditCards={creditCards}
                      debts={debts}
                      group={group}
                      key={`income-${group.group}`}
                      periods={periods}
                      tone="positive"
                    />
                  ))}
                  <TableRow className="bg-muted font-medium">
                    <TableCell className="sticky left-0 z-10 min-w-56 bg-card"><strong>Total de Entradas</strong></TableCell>
                    {periods.map((period) => {
                      const value = cashFlow.incomeTotals.get(period.key) ?? 0;
                      return (
                        <TableCell className={moneyClass(value, "positive")} key={period.key}>
                          {value ? currency(value) : "-"}
                        </TableCell>
                      );
                    })}
                    <TableCell className={moneyClass(cashFlow.incomeTotal, "positive")}>
                      {cashFlow.incomeTotal ? currency(cashFlow.incomeTotal) : "-"}
                    </TableCell>
                  </TableRow>
                  <TableRow className="bg-muted/60">
                    <TableCell className="sticky left-0 z-10 min-w-56 bg-card"><strong>Saidas</strong></TableCell>
                    <TableCell colSpan={periods.length + 1} />
                  </TableRow>
                  {cashFlow.expenseGroups.map((group) => (
                    <CashFlowGroupDetails
                      accounts={accounts}
                      categories={categories}
                      creditCards={creditCards}
                      debts={debts}
                      group={group}
                      key={`expense-${group.group}`}
                      periods={periods}
                      tone="negative"
                    />
                  ))}
                  <TableRow className="bg-muted font-medium">
                    <TableCell className="sticky left-0 z-10 min-w-56 bg-card"><strong>Total de Saidas</strong></TableCell>
                    {periods.map((period) => {
                      const value = cashFlow.expenseTotals.get(period.key) ?? 0;
                      return (
                        <TableCell className={moneyClass(value, "negative")} key={period.key}>
                          {value ? currency(value) : "-"}
                        </TableCell>
                      );
                    })}
                    <TableCell className={moneyClass(cashFlow.expenseTotal, "negative")}>
                      {cashFlow.expenseTotal ? currency(cashFlow.expenseTotal) : "-"}
                    </TableCell>
                  </TableRow>
                </>
              ) : (
                <TableRow>
                  <TableCell colSpan={periods.length + 2}>Nenhum lancamento encontrado para o periodo.</TableCell>
                </TableRow>
              )}
              <TableRow className="bg-muted font-medium">
                <TableCell className="sticky left-0 z-10 min-w-56 bg-card"><strong>Resultado</strong></TableCell>
                {periods.map((period) => {
                  const value = cashFlow.resultTotals.get(period.key) ?? 0;
                  return (
                    <TableCell className={moneyClass(value)} key={period.key}>
                      {value ? currency(value) : "-"}
                    </TableCell>
                  );
                })}
                <TableCell className={moneyClass(cashFlow.grandTotal)}>
                  {cashFlow.grandTotal ? currency(cashFlow.grandTotal) : "-"}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </SectionCard>

        <SectionCard title="Lancamentos do periodo">
          <TransactionsTable accounts={accounts} categories={categories} creditCards={creditCards} debts={debts} transactions={transactions} />
        </SectionCard>
      </div>
    </div>
  );
}
