import { prisma } from "@/lib/prisma";
import { DebtsManager, NewDebtForm } from "@/components/finance/forms";
import { PageHeader, SectionCard } from "@/components/finance/common";

export const dynamic = "force-dynamic";

export default async function DebtsPage() {
  const [debts, accounts, categories] = await Promise.all([
    prisma.debt.findMany({
      include: {
        transactions: {
          include: { account: true, category: true, creditCard: true, debt: true },
          orderBy: { dueDate: "asc" }
        }
      },
      orderBy: { outstandingAmount: "desc" }
    }),
    prisma.account.findMany({ orderBy: { name: "asc" } }),
    prisma.category.findMany({ where: { type: "EXPENSE" }, orderBy: [{ group: "asc" }, { name: "asc" }] })
  ]);

  return (
    <div className="flex w-full min-w-0 flex-col gap-6 p-4 md:p-6">
      <PageHeader eyebrow="Dividas" title="Dividas e emprestimos" description="Controle credores, vencimentos e saldos devedores." />
      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        <SectionCard title="Dividas cadastradas">
          <DebtsManager accounts={accounts} categories={categories} debts={debts} />
        </SectionCard>
        <SectionCard title="Nova divida">
          <NewDebtForm />
        </SectionCard>
      </div>
    </div>
  );
}
