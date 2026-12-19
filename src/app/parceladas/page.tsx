import { prisma } from "@/lib/prisma";
import { PageHeader, SectionCard } from "@/components/finance/common";
import { InstallmentPurchaseForm } from "@/components/finance/forms";

export const dynamic = "force-dynamic";

export default async function InstallmentsPage() {
  const [cards, categories] = await Promise.all([
    prisma.creditCard.findMany({ orderBy: { name: "asc" } }),
    prisma.category.findMany({ where: { type: "EXPENSE" }, orderBy: [{ group: "asc" }, { name: "asc" }] })
  ]);

  return (
    <div className="flex w-full min-w-0 flex-col gap-6 p-4 md:p-6">
      <PageHeader eyebrow="Parceladas" title="Compra parcelada no cartao" description="Gere automaticamente as parcelas futuras no fluxo de caixa." />
      <SectionCard title="Nova compra parcelada">
        <InstallmentPurchaseForm cards={cards} categories={categories} />
      </SectionCard>
    </div>
  );
}
