import { prisma } from "@/lib/prisma";
import { DebtCreateDialog, DebtsManager } from "@/components/finance/forms";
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
    <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-8 px-5 py-6 md:px-8 md:py-8">
      <PageHeader
        eyebrow="Dividas"
        title="Dividas e emprestimos"
        description="Controle credores, vencimentos e saldos devedores."
        action={<DebtCreateDialog />}
      />
      <SectionCard title="Dividas cadastradas" description="Abra uma divida para editar dados e parcelas.">
        <DebtsManager accounts={accounts} categories={categories} debts={debts} />
      </SectionCard>
    </div>
  );
}
