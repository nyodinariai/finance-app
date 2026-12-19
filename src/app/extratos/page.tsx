import { prisma } from "@/lib/prisma";
import { currency, shortDate, toNumber } from "@/lib/finance";
import { PageHeader, SectionCard, StatementLink } from "@/components/finance/common";

export const dynamic = "force-dynamic";

export default async function StatementsPage() {
  const [accounts, cards, debts] = await Promise.all([
    prisma.account.findMany({ orderBy: { name: "asc" } }),
    prisma.creditCard.findMany({ orderBy: { name: "asc" } }),
    prisma.debt.findMany({ orderBy: { description: "asc" } })
  ]);

  return (
    <div className="flex w-full min-w-0 flex-col gap-6 p-4 md:p-6">
      <PageHeader eyebrow="Extratos" title="Extratos" description="Acesse a movimentacao individual de contas, cartoes e dividas." />
      <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <SectionCard title="Contas">
          <div className="grid gap-3">
            {accounts.map((account) => (
              <StatementLink href={`/contas/${account.id}`} key={account.id} name={account.name} detail={`${account.institution ?? account.type} - saldo inicial em ${shortDate(account.openingBalanceDate)}`} value={currency(toNumber(account.currentBalance))} />
            ))}
          </div>
        </SectionCard>
        <SectionCard title="Cartoes">
          <div className="grid gap-3">
            {cards.map((card) => (
              <StatementLink href={`/cartoes/${card.id}`} key={card.id} name={card.name} detail={`${card.issuer} - vence dia ${card.dueDay}`} value={currency(toNumber(card.currentBalance))} />
            ))}
          </div>
        </SectionCard>
        <SectionCard title="Dividas">
          <div className="grid gap-3">
            {debts.map((debt) => (
              <StatementLink href={`/dividas/${debt.id}`} key={debt.id} name={debt.description} detail={`${debt.creditor} - ${debt.status}`} value={currency(toNumber(debt.outstandingAmount))} />
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
