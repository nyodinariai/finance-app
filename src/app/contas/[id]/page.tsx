import type { Prisma } from "@prisma/client";
import { notFound } from "next/navigation";
import { WalletCards } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { currency, shortDate, toNumber } from "@/lib/finance";
import { MetricCard, PageHeader, SectionCard } from "@/components/finance/common";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";

export const dynamic = "force-dynamic";

function categoryLabel(category: { group: string; name: string } | null) {
  if (!category) return "-";
  return `${category.group || "Geral"} > ${category.name}`;
}

export default async function AccountStatementPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const account = await prisma.account.findUnique({
    where: { id },
    include: {
      transactions: {
        include: { category: true, creditCard: true, debt: true },
        orderBy: { dueDate: "desc" }
      }
    }
  });

  if (!account) notFound();

  const paidTransactions = account.transactions.filter((transaction) => transaction.paidAt);
  const income = paidTransactions
    .filter((transaction) => transaction.type === "INCOME")
    .reduce((sum, transaction) => sum + toNumber(transaction.amount), 0);
  const expenses = paidTransactions
    .filter((transaction) => transaction.type === "EXPENSE")
    .reduce((sum, transaction) => sum + toNumber(transaction.amount), 0);

  return (
    <main className="main">
      <PageHeader
        eyebrow="Extrato de conta"
        title={account.name}
        description={`${account.institution ?? "Sem instituicao"} - ${account.type} - saldo inicial de ${currency(toNumber(account.openingBalance))} em ${shortDate(account.openingBalanceDate)}`}
        action={<span className="badge"><WalletCards size={15} /> {currency(toNumber(account.currentBalance))}</span>}
      />
      <section className="grid grid-4">
        <MetricCard title="Saldo atual" value={currency(toNumber(account.currentBalance))} />
        <MetricCard title="Entradas pagas" value={currency(income)} tone="positive" />
        <MetricCard title="Saidas pagas" value={currency(expenses)} tone="negative" />
        <MetricCard title="Movimento liquido" value={currency(income - expenses)} tone={income - expenses < 0 ? "negative" : "positive"} />
      </section>
      <section className="section">
        <SectionCard title="Movimentacoes" description="Lancamentos vinculados a esta conta.">
          <StatementTable transactions={account.transactions} />
        </SectionCard>
      </section>
    </main>
  );
}

function StatementTable({
  transactions
}: {
  transactions: Prisma.AccountGetPayload<{
    include: {
      transactions: {
        include: { category: true; creditCard: true; debt: true };
      };
    };
  }>["transactions"];
}) {
  if (!transactions.length) return <p>Nenhuma movimentacao encontrada.</p>;

  return (
    <Table>
      <THead>
        <TR>
          <TH>Data</TH>
          <TH>Descricao</TH>
          <TH>Tipo</TH>
          <TH>Categoria</TH>
          <TH>Cartao</TH>
          <TH>Divida</TH>
          <TH>Valor</TH>
        </TR>
      </THead>
      <TBody>
        {transactions.map((transaction) => (
          <TR key={transaction.id}>
            <TD>{shortDate(transaction.dueDate)}</TD>
            <TD><strong>{transaction.description}</strong></TD>
            <TD>{transaction.type}</TD>
            <TD>{categoryLabel(transaction.category)}</TD>
            <TD>{transaction.creditCard?.name ?? "-"}</TD>
            <TD>{transaction.debt?.description ?? "-"}</TD>
            <TD className={transaction.type === "EXPENSE" ? "money-negative" : "money-positive"}>
              {currency(toNumber(transaction.amount))}
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}
