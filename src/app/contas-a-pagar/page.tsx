import { prisma } from "@/lib/prisma";
import { PageHeader, SectionCard } from "@/components/finance/common";
import { OpenTransactionsTable, PaidTransactionsTable, PayableReceivableCreateDialog } from "@/components/finance/forms";
import { PeriodFilter } from "@/components/finance/period-filter";

export const dynamic = "force-dynamic";

function singleParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function parsePeriodParam(value: string | string[] | undefined) {
  const parsed = Number(singleParam(value));
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function periodRange(year: number | null, month: number | null) {
  if (!year && !month) return null;

  const baseYear = year ?? new Date().getFullYear();
  if (month) {
    return {
      gte: new Date(baseYear, month - 1, 1, 0, 0, 0),
      lt: new Date(baseYear, month, 1, 0, 0, 0)
    };
  }

  return {
    gte: new Date(baseYear, 0, 1, 0, 0, 0),
    lt: new Date(baseYear + 1, 0, 1, 0, 0, 0)
  };
}

export default async function PayablesPage({
  searchParams
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const selectedYear = parsePeriodParam(params?.year);
  const selectedMonth = parsePeriodParam(params?.month);
  const range = periodRange(selectedYear, selectedMonth);

  const [open, paid, accounts, categories, creditCards, debts] = await Promise.all([
    prisma.transaction.findMany({
      where: { type: "EXPENSE", paidAt: null, ...(range ? { dueDate: range } : {}) },
      include: { account: true, category: true, creditCard: true, debt: true },
      orderBy: { dueDate: "asc" }
    }),
    prisma.transaction.findMany({
      where: { type: "EXPENSE", paidAt: { not: null, ...(range ?? {}) } },
      include: { account: true, category: true, creditCard: true, debt: true },
      orderBy: { paidAt: "desc" },
      take: 30
    }),
    prisma.account.findMany({ orderBy: { name: "asc" } }),
    prisma.category.findMany({ orderBy: [{ type: "asc" }, { group: "asc" }, { name: "asc" }] }),
    prisma.creditCard.findMany({ orderBy: { name: "asc" } }),
    prisma.debt.findMany({ orderBy: { description: "asc" } })
  ]);

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-8 px-5 py-6 md:px-8 md:py-8">
      <PageHeader
        eyebrow="Contas a pagar"
        title="Contas a pagar"
        description="Despesas em aberto, parcelas de dividas e demais compromissos."
        action={
          <PayableReceivableCreateDialog
            accounts={accounts}
            categories={categories}
            creditCards={creditCards}
            debts={debts}
            kind="payable"
          />
        }
      />
      <div className="grid min-w-0 gap-4">
        <SectionCard title="Filtro por periodo" description="Filtra abertas pelo vencimento e pagas pela data de pagamento.">
          <PeriodFilter action="/contas-a-pagar" selectedMonth={selectedMonth} selectedYear={selectedYear} />
        </SectionCard>
        <SectionCard title="Em aberto" description="Ao marcar como pago, o saldo da conta vinculada e atualizado.">
          <OpenTransactionsTable accounts={accounts} categories={categories} creditCards={creditCards} debts={debts} kind="payable" transactions={open} />
        </SectionCard>
        <SectionCard title="Pagas recentemente">
          <PaidTransactionsTable accounts={accounts} categories={categories} creditCards={creditCards} debts={debts} kind="payable" transactions={paid} />
        </SectionCard>
      </div>
    </div>
  );
}
