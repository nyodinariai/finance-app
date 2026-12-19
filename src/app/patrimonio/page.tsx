import { prisma } from "@/lib/prisma";
import { AssetsManager, NewAssetForm } from "@/components/finance/forms";
import { PageHeader, SectionCard } from "@/components/finance/common";

export const dynamic = "force-dynamic";

export default async function AssetsPage() {
  const assets = await prisma.asset.findMany({ orderBy: { currentValue: "desc" } });

  return (
    <div className="flex w-full min-w-0 flex-col gap-6 p-4 md:p-6">
      <PageHeader eyebrow="Patrimonio" title="Bens e direitos" description="Gerencie ativos que compoem seu patrimonio." />
      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        <SectionCard title="Bens cadastrados">
          <AssetsManager assets={assets} />
        </SectionCard>
        <SectionCard title="Novo bem ou direito">
          <NewAssetForm />
        </SectionCard>
      </div>
    </div>
  );
}
