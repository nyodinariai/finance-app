import { prisma } from "@/lib/prisma";
import { balanceSheet, cashFlow, currency, monthBounds } from "@/lib/finance";
import { PageHeader, SectionCard } from "@/components/finance/common";
import { PeriodFilter } from "@/components/finance/period-filter";

export const dynamic = "force-dynamic";

function singleParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function parsePeriodParam(value: string | string[] | undefined) {
  const parsed = Number(singleParam(value));
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function reportPeriod(year: number | null, month: number | null) {
  if (!year && !month) {
    const { start, end } = monthBounds();
    return { start, end };
  }

  const baseYear = year ?? new Date().getFullYear();
  if (month) {
    return {
      start: new Date(baseYear, month - 1, 1, 0, 0, 0),
      end: new Date(baseYear, month, 0, 23, 59, 59)
    };
  }

  return {
    start: new Date(baseYear, 0, 1, 0, 0, 0),
    end: new Date(baseYear, 11, 31, 23, 59, 59)
  };
}

export default async function ReportsPage({
  searchParams
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const selectedYear = parsePeriodParam(params?.year);
  const selectedMonth = parsePeriodParam(params?.month);
  const { start, end } = reportPeriod(selectedYear, selectedMonth);
  const [accounts, assets, debts, transactions] = await Promise.all([
    prisma.account.findMany(),
    prisma.asset.findMany(),
    prisma.debt.findMany(),
    prisma.transaction.findMany({ where: { competenceDate: { gte: start, lte: end } } })
  ]);

  const sheet = balanceSheet(accounts, assets, debts);
  const flow = cashFlow(transactions);
  const result = flow.income - flow.expenses;

  return (
    <main className="main">
      <PageHeader eyebrow="Relatorios" title="Balanco patrimonial e DRE pessoal" description="DRE por competencia e balanco patrimonial pela posicao atual." />
      <div className="grid">
        <SectionCard title="Filtro da DRE" description="Filtra receitas e despesas pela data de competencia.">
          <PeriodFilter action="/relatorios" selectedMonth={selectedMonth} selectedYear={selectedYear} />
        </SectionCard>
      </div>
      <div className="section grid grid-2">
        <SectionCard title="Balanco patrimonial">
          <ReportLine label="Disponibilidades" value={sheet.cash} />
          <ReportLine label="Bens e direitos" value={sheet.assetsTotal} />
          <ReportLine label="Ativo total" value={sheet.totalAssets} strong />
          <ReportLine label="Dividas e obrigacoes" value={sheet.liabilities} negative />
          <ReportLine label="Patrimonio liquido" value={sheet.equity} strong />
        </SectionCard>
        <SectionCard title="DRE pessoal">
          <ReportLine label="Receitas" value={flow.income} />
          <ReportLine label="Despesas" value={flow.expenses} negative />
          <ReportLine label="Resultado operacional" value={result} strong />
          <ReportLine label="Margem de poupanca" value={flow.income ? (result / flow.income) * 100 : 0} suffix="%" />
        </SectionCard>
      </div>
    </main>
  );
}

function ReportLine({
  label,
  value,
  negative = false,
  strong = false,
  suffix
}: {
  label: string;
  value: number;
  negative?: boolean;
  strong?: boolean;
  suffix?: string;
}) {
  const formatted = suffix === "%" ? `${value.toFixed(1)}%` : currency(value);
  return (
    <div className="statement-link">
      <span>{label}</span>
      <strong className={negative ? "money-negative" : value >= 0 ? "money-positive" : "money-negative"}>
        {strong ? formatted : formatted}
      </strong>
    </div>
  );
}
