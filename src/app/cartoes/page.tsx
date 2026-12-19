import { prisma } from "@/lib/prisma";
import { CreditCardCreateDialog, CreditCardsManager } from "@/components/finance/forms";
import { PageHeader, SectionCard } from "@/components/finance/common";

export const dynamic = "force-dynamic";

export default async function CardsPage() {
  const cards = await prisma.creditCard.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-8 px-5 py-6 md:px-8 md:py-8">
      <PageHeader
        eyebrow="Cartoes"
        title="Cartoes de credito"
        description="Controle limites, vencimentos e exposicao."
        action={<CreditCardCreateDialog />}
      />
      <SectionCard title="Cartoes cadastrados" description="Limite, fechamento e saldo de cada cartao.">
        <CreditCardsManager cards={cards} />
      </SectionCard>
    </div>
  );
}
