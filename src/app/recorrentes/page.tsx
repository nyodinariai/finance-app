import { prisma } from "@/lib/prisma";
import { PageHeader, SectionCard } from "@/components/finance/common";
import { RecurringCreateDialog, RecurringEntriesManager } from "@/components/finance/forms";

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
    <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-8 px-5 py-6 md:px-8 md:py-8">
      <PageHeader
        eyebrow="Recorrentes"
        title="Pagamentos e recebimentos recorrentes"
        description="Cadastre recorrencias e gere o proximo lancamento planejado no fluxo."
        action={(
          <RecurringCreateDialog
            accounts={accounts}
            categories={categories}
            creditCards={creditCards}
            debts={debts}
          />
        )}
      />
      <SectionCard title="Recorrentes cadastrados" description="Gere o proximo lancamento ou edite a recorrencia.">
        <RecurringEntriesManager accounts={accounts} categories={categories} creditCards={creditCards} debts={debts} entries={entries} />
      </SectionCard>
    </div>
  );
}
