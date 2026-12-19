import { prisma } from "@/lib/prisma";
import { CreditCardsManager, NewCreditCardForm } from "@/components/finance/forms";
import { PageHeader, SectionCard } from "@/components/finance/common";

export const dynamic = "force-dynamic";

export default async function CardsPage() {
  const cards = await prisma.creditCard.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="flex w-full min-w-0 flex-col gap-6 p-4 md:p-6">
      <PageHeader eyebrow="Cartoes" title="Cartoes de credito" description="Controle limites, vencimentos e exposicao." />
      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        <SectionCard title="Cartoes cadastrados" description="Abra um item para editar.">
          <CreditCardsManager cards={cards} />
        </SectionCard>
        <SectionCard title="Novo cartao">
          <NewCreditCardForm />
        </SectionCard>
      </div>
    </div>
  );
}
