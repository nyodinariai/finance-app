import { prisma } from "@/lib/prisma";
import { AccountCreateDialog, AccountsManager } from "@/components/finance/forms";
import { PageHeader, SectionCard } from "@/components/finance/common";

export const dynamic = "force-dynamic";

export default async function AccountsPage() {
  const accounts = await prisma.account.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-8 px-5 py-6 md:px-8 md:py-8">
      <PageHeader
        eyebrow="Contas"
        title="Contas correntes"
        description="Cadastre, edite e exclua contas."
        action={<AccountCreateDialog />}
      />
      <SectionCard title="Contas cadastradas" description="Saldos atuais e dados de cada conta.">
        <AccountsManager accounts={accounts} />
      </SectionCard>
    </div>
  );
}
