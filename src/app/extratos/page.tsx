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
    <main className="main">
      <PageHeader eyebrow="Extratos" title="Extratos" description="Acesse a movimentacao individual de contas, cartoes e dividas." />
      <div className="grid grid-3">
        <SectionCard title="Contas">
          <div className="stack">
            {accounts.map((account) => (
              <StatementLink href={`/contas/${account.id}`} key={account.id} name={account.name} detail={`${account.institution ?? account.type} - saldo inicial em ${shortDate(account.openingBalanceDate)}`} value={currency(toNumber(account.currentBalance))} />
            ))}
          </div>
        </SectionCard>
        <SectionCard title="Cartoes">
          <div className="stack">
            {cards.map((card) => (
              <StatementLink href={`/cartoes/${card.id}`} key={card.id} name={card.name} detail={`${card.issuer} - vence dia ${card.dueDay}`} value={currency(toNumber(card.currentBalance))} />
            ))}
          </div>
        </SectionCard>
        <SectionCard title="Dividas">
          <div className="stack">
            {debts.map((debt) => (
              <StatementLink href={`/dividas/${debt.id}`} key={debt.id} name={debt.description} detail={`${debt.creditor} - ${debt.status}`} value={currency(toNumber(debt.outstandingAmount))} />
            ))}
          </div>
        </SectionCard>
      </div>
    </main>
  );
}
