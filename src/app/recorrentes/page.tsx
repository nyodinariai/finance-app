import { prisma } from "@/lib/prisma";
import { PageHeader, SectionCard } from "@/components/finance/common";
import { RecurringEntriesManager, RecurringEntryForm } from "@/components/finance/forms";

export const dynamic = "force-dynamic";

export default async function RecurringPage() {
  const [entries, accounts, categories, creditCards, debts] = await Promise.all([
    prisma.recurringEntry.findMany({
      include: { account: true, category: true, creditCard: true, debt: true },
      orderBy: { nextDueDate: "asc" }
    }),
    prisma.account.findMany({ orderBy: { name: "asc" } }),
    prisma.category.findMany({ orderBy: [{ type: "asc" }, { group: "asc" }, { name: "asc" }] }),
    prisma.creditCard.findMany({ orderBy: { name: "asc" } }),
    prisma.debt.findMany({ orderBy: { description: "asc" } })
  ]);

  return (
    <div className="flex w-full min-w-0 flex-col gap-6 p-4 md:p-6">
      <PageHeader eyebrow="Recorrentes" title="Pagamentos e recebimentos recorrentes" description="Cadastre recorrencias e gere o proximo lancamento planejado no fluxo." />
      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        <SectionCard title="Recorrentes cadastrados">
          <RecurringEntriesManager accounts={accounts} categories={categories} creditCards={creditCards} debts={debts} entries={entries} />
        </SectionCard>
        <SectionCard title="Novo recorrente">
          <RecurringEntryForm accounts={accounts} categories={categories} creditCards={creditCards} debts={debts} />
        </SectionCard>
      </div>
    </div>
  );
}
