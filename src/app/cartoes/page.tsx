import { prisma } from "@/lib/prisma";
import { CreditCardsManager, NewCreditCardForm } from "@/components/finance/forms";
import { PageHeader, SectionCard } from "@/components/finance/common";

export const dynamic = "force-dynamic";

export default async function CardsPage() {
  const cards = await prisma.creditCard.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <main className="main">
      <PageHeader eyebrow="Cartoes" title="Cartoes de credito" description="Controle limites, vencimentos e exposicao." />
      <div className="grid grid-2">
        <SectionCard title="Cartoes cadastrados" description="Abra um item para editar.">
          <CreditCardsManager cards={cards} />
        </SectionCard>
        <SectionCard title="Novo cartao">
          <NewCreditCardForm />
        </SectionCard>
      </div>
    </main>
  );
}
