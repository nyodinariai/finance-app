import { ArrowDownCircle, ArrowUpCircle, BadgeDollarSign, PiggyBank } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { balanceSheet, cashFlow, currency, monthBounds, shortDate } from "@/lib/finance";
import { MetricCard, PageHeader, SectionCard, StatementLink } from "@/components/finance/common";
import { PeriodFilter } from "@/components/finance/period-filter";

export const dynamic = "force-dynamic";

function singleParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function parsePeriodParam(value: string | string[] | undefined) {
  const parsed = Number(singleParam(value));
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function dashboardPeriod(year: number | null, month: number | null) {
  if (!year && !month) {
    const { start, end } = monthBounds();
    return { start, end, label: "Mes atual" };
  }

  const baseYear = year ?? new Date().getFullYear();
  if (month) {
    const start = new Date(baseYear, month - 1, 1, 0, 0, 0);
    const end = new Date(baseYear, month, 0, 23, 59, 59);
    const label = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(start);

    return { start, end, label };
  }

  return {
    start: new Date(baseYear, 0, 1, 0, 0, 0),
    end: new Date(baseYear, 11, 31, 23, 59, 59),
    label: String(baseYear)
  };
}

export default async function Home({
  searchParams
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const selectedYear = parsePeriodParam(params?.year);
  const selectedMonth = parsePeriodParam(params?.month);
  const { start, end, label } = dashboardPeriod(selectedYear, selectedMonth);

  const [accounts, creditCards, monthTransactions, assets, debts] = await Promise.all([
    prisma.account.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.creditCard.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.transaction.findMany({
      where: { dueDate: { gte: start, lte: end } },
      orderBy: { dueDate: "asc" }
    }),
    prisma.asset.findMany({ orderBy: { currentValue: "desc" } }),
    prisma.debt.findMany({ orderBy: { outstandingAmount: "desc" } })
  ]);

  const flow = cashFlow(monthTransactions);
  const sheet = balanceSheet(accounts, assets, debts);
  const result = flow.income - flow.expenses;

  return (
    <div className="flex w-full min-w-0 flex-col gap-6 p-4 md:p-6">
      <PageHeader
        eyebrow="Dashboard"
        title="Gestao de financas pessoais"
        description={`Resumo do fluxo por vencimento: ${label}. Patrimonio exibido pelo saldo atual.`}
      />

      <SectionCard title="Filtro por periodo" description="Filtra receitas, despesas e resultado pelo vencimento dos lancamentos.">
        <PeriodFilter action="/" selectedMonth={selectedMonth} selectedYear={selectedYear} />
      </SectionCard>

      <section className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Receitas" value={currency(flow.income)} tone="positive" icon={<ArrowUpCircle size={16} />} />
        <MetricCard title="Despesas" value={currency(flow.expenses)} tone="negative" icon={<ArrowDownCircle size={16} />} />
        <MetricCard title="Resultado" value={currency(result)} tone={result >= 0 ? "positive" : "negative"} icon={<BadgeDollarSign size={16} />} />
        <MetricCard title="Patrimonio liquido" value={currency(sheet.equity)} icon={<PiggyBank size={16} />} />
      </section>

      <section className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <SectionCard title="Contas" description="Acesso rapido aos extratos das contas.">
          <div className="grid gap-3">
            {accounts.map((account) => (
              <StatementLink
                href={`/contas/${account.id}`}
                key={account.id}
                name={account.name}
                detail={`${account.institution ?? account.type} - saldo inicial em ${shortDate(account.openingBalanceDate)}`}
                value={currency(Number(account.currentBalance))}
              />
            ))}
          </div>
        </SectionCard>
        <SectionCard title="Cartoes" description="Exposicao atual por cartao.">
          <div className="grid gap-3">
            {creditCards.map((card) => (
              <StatementLink
                href={`/cartoes/${card.id}`}
                key={card.id}
                name={card.name}
                detail={`${card.issuer} - vence dia ${card.dueDay}`}
                value={currency(Number(card.currentBalance))}
              />
            ))}
          </div>
        </SectionCard>
        <SectionCard title="Dividas" description="Saldos devedores e extratos.">
          <div className="grid gap-3">
            {debts.map((debt) => (
              <StatementLink
                href={`/dividas/${debt.id}`}
                key={debt.id}
                name={debt.description}
                detail={`${debt.creditor} - ${debt.status}`}
                value={currency(Number(debt.outstandingAmount))}
              />
            ))}
          </div>
        </SectionCard>
      </section>
    </div>
  );
}
