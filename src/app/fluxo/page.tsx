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
import { Input, SelectInput } from "@/components/ui/input";
import { Field } from "@/components/ui/form";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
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
  if (tone === "positive" && value > 0) return "money-positive money-column";
  if (tone === "negative" && value > 0) return "money-negative money-column";
  if (value < 0) return "money-negative money-column";
  if (value > 0) return "money-positive money-column";
  return "money-column";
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
        <button className={`cash-flow-value ${moneyClass(value, tone)}`} type="button">{currency(value)}</button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{label}</DialogTitle>
          <DialogDescription>
            Lancamentos feitos neste periodo.
          </DialogDescription>
        </DialogHeader>
        <Table>
          <THead>
            <TR>
              <TH>Data</TH>
              <TH>Descricao</TH>
              <TH>Conta</TH>
              <TH>Valor</TH>
              <TH>Acoes</TH>
            </TR>
          </THead>
          <TBody>
            {transactions.map((transaction) => (
              <TR key={transaction.id}>
                <TD>{shortDate(transaction.dueDate)}</TD>
                <TD><strong>{transaction.description}</strong></TD>
                <TD>{transaction.account?.name ?? "-"}</TD>
                <TD className={transaction.type === "EXPENSE" ? "money-negative" : "money-positive"}>{currency(toNumber(transaction.amount))}</TD>
                <TD>
                  <TransactionEditDialog
                    accounts={accounts}
                    categories={categories}
                    creditCards={creditCards}
                    debts={debts}
                    showDelete
                    transaction={transaction}
                  />
                </TD>
              </TR>
            ))}
          </TBody>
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
    <TR>
      <TD colSpan={periods.length + 2}>
        <details className="cash-flow-group-details" open>
          <summary
            className="cash-flow-group-summary"
            style={{ gridTemplateColumns: `minmax(220px, 1fr) repeat(${periods.length + 1}, minmax(132px, max-content))` }}
          >
            <strong>{group.group}</strong>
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
          <div className="cash-flow-group-content">
            {group.rows.map((row) => (
              <div
                className="cash-flow-category-row"
                key={`${group.group}-${row.category}`}
                style={{ gridTemplateColumns: `minmax(220px, 1fr) repeat(${periods.length + 1}, minmax(132px, max-content))` }}
              >
                <strong>{row.category}</strong>
                {periods.map((period) => {
                  const value = row.values.get(period.key) ?? 0;
                  return (
                    <span className="money-column" key={period.key}>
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
      </TD>
    </TR>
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
    <main className="main">
      <PageHeader
        eyebrow="Fluxo de caixa"
        title="Lancamentos"
        description="Registre, edite e exclua receitas, despesas e transferencias."
        action={(
          <Dialog>
            <DialogTrigger asChild>
              <Button><Plus size={16} /> Novo lancamento</Button>
            </DialogTrigger>
            <DialogContent>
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
      <div className="grid">
        <SectionCard title="Filtro do fluxo" description="Escolha o intervalo e a forma de exibicao das colunas.">
          <form action="/fluxo" className="filter-form cash-flow-filter">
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
            <div className="filter-actions">
              <Button type="submit">Filtrar</Button>
            </div>
          </form>
        </SectionCard>

        <SectionCard title="Fluxo por categoria" description="Categorias nas linhas e periodos nas colunas. Receitas positivas, despesas negativas.">
          <Table>
            <THead>
              <TR>
                <TH className="sticky-column">Categoria</TH>
                {periods.map((period) => (
                  <TH className="money-column" key={period.key}>{period.label}</TH>
                ))}
                <TH className="money-column">Total</TH>
              </TR>
            </THead>
            <TBody>
              {cashFlow.incomeRows.length || cashFlow.expenseRows.length ? (
                <>
                  <TR className="section-row">
                    <TD className="sticky-column"><strong>Entradas</strong></TD>
                    <TD colSpan={periods.length + 1} />
                  </TR>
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
                  <TR className="total-row">
                    <TD className="sticky-column"><strong>Total de Entradas</strong></TD>
                    {periods.map((period) => {
                      const value = cashFlow.incomeTotals.get(period.key) ?? 0;
                      return (
                        <TD className={moneyClass(value, "positive")} key={period.key}>
                          {value ? currency(value) : "-"}
                        </TD>
                      );
                    })}
                    <TD className={moneyClass(cashFlow.incomeTotal, "positive")}>
                      {cashFlow.incomeTotal ? currency(cashFlow.incomeTotal) : "-"}
                    </TD>
                  </TR>
                  <TR className="section-row">
                    <TD className="sticky-column"><strong>Saidas</strong></TD>
                    <TD colSpan={periods.length + 1} />
                  </TR>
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
                  <TR className="total-row">
                    <TD className="sticky-column"><strong>Total de Saidas</strong></TD>
                    {periods.map((period) => {
                      const value = cashFlow.expenseTotals.get(period.key) ?? 0;
                      return (
                        <TD className={moneyClass(value, "negative")} key={period.key}>
                          {value ? currency(value) : "-"}
                        </TD>
                      );
                    })}
                    <TD className={moneyClass(cashFlow.expenseTotal, "negative")}>
                      {cashFlow.expenseTotal ? currency(cashFlow.expenseTotal) : "-"}
                    </TD>
                  </TR>
                </>
              ) : (
                <TR>
                  <TD colSpan={periods.length + 2}>Nenhum lancamento encontrado para o periodo.</TD>
                </TR>
              )}
              <TR className="total-row">
                <TD className="sticky-column"><strong>Resultado</strong></TD>
                {periods.map((period) => {
                  const value = cashFlow.resultTotals.get(period.key) ?? 0;
                  return (
                    <TD className={moneyClass(value)} key={period.key}>
                      {value ? currency(value) : "-"}
                    </TD>
                  );
                })}
                <TD className={moneyClass(cashFlow.grandTotal)}>
                  {cashFlow.grandTotal ? currency(cashFlow.grandTotal) : "-"}
                </TD>
              </TR>
            </TBody>
          </Table>
        </SectionCard>

        <SectionCard title="Lancamentos do periodo">
          <TransactionsTable accounts={accounts} categories={categories} creditCards={creditCards} debts={debts} transactions={transactions} />
        </SectionCard>
      </div>
    </main>
  );
}
