import { prisma } from "@/lib/prisma";
import { AccountsManager, NewAccountForm } from "@/components/finance/forms";
import { PageHeader, SectionCard } from "@/components/finance/common";

export const dynamic = "force-dynamic";

export default async function AccountsPage() {
  const accounts = await prisma.account.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="flex w-full min-w-0 flex-col gap-6 p-4 md:p-6">
      <PageHeader eyebrow="Contas" title="Contas correntes" description="Cadastre, edite e exclua contas." />
      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        <SectionCard title="Contas cadastradas" description="Abra um item para editar.">
          <AccountsManager accounts={accounts} />
        </SectionCard>
        <SectionCard title="Nova conta">
          <NewAccountForm />
        </SectionCard>
      </div>
    </div>
  );
}
