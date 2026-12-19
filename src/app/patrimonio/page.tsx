import { prisma } from "@/lib/prisma";
import { AssetCreateDialog, AssetsManager } from "@/components/finance/forms";
import { PageHeader, SectionCard } from "@/components/finance/common";

export const dynamic = "force-dynamic";

export default async function AssetsPage() {
  const assets = await prisma.asset.findMany({ orderBy: { currentValue: "desc" } });

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-8 px-5 py-6 md:px-8 md:py-8">
      <PageHeader
        eyebrow="Patrimonio"
        title="Bens e direitos"
        description="Gerencie ativos que compoem seu patrimonio."
        action={<AssetCreateDialog />}
      />
      <SectionCard title="Bens cadastrados" description="Valor atual e data de aquisicao.">
        <AssetsManager assets={assets} />
      </SectionCard>
    </div>
  );
}
