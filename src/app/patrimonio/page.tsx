import { prisma } from "@/lib/prisma";
import { AssetsManager, NewAssetForm } from "@/components/finance/forms";
import { PageHeader, SectionCard } from "@/components/finance/common";

export const dynamic = "force-dynamic";

export default async function AssetsPage() {
  const assets = await prisma.asset.findMany({ orderBy: { currentValue: "desc" } });

  return (
    <main className="main">
      <PageHeader eyebrow="Patrimonio" title="Bens e direitos" description="Gerencie ativos que compoem seu patrimonio." />
      <div className="grid grid-2">
        <SectionCard title="Bens cadastrados">
          <AssetsManager assets={assets} />
        </SectionCard>
        <SectionCard title="Novo bem ou direito">
          <NewAssetForm />
        </SectionCard>
      </div>
    </main>
  );
}
