import type { Prisma } from "@prisma/client";
import { notFound } from "next/navigation";
import { WalletCards } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { currency, shortDate, toNumber } from "@/lib/finance";
import { EmptyState, MetricCard, Money, PageHeader, SectionCard, TypeBadge } from "@/components/finance/common";
import { BrandLogo } from "@/components/finance/brand-logo";
import { accountTypes, optionLabel } from "@/components/finance/constants";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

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
    <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-8 px-5 py-6 md:px-8 md:py-8">
      <PageHeader
        eyebrow="Extrato de conta"
        title={account.name}
        description={`${account.institution ?? "Sem instituicao"} - ${optionLabel(accountTypes, account.type)} - saldo inicial de ${currency(toNumber(account.openingBalance))} em ${shortDate(account.openingBalanceDate)}`}
        leading={<BrandLogo name={account.institution} size={40} />}
        action={<Badge variant="secondary"><WalletCards /> {currency(toNumber(account.currentBalance))}</Badge>}
      />
      <section className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Saldo atual" value={currency(toNumber(account.currentBalance))} />
        <MetricCard title="Entradas pagas" value={currency(income)} tone="positive" />
        <MetricCard title="Saidas pagas" value={currency(expenses)} tone="negative" />
        <MetricCard title="Movimento liquido" value={currency(income - expenses)} tone={income - expenses < 0 ? "negative" : "positive"} />
      </section>
      <section className="min-w-0">
        <SectionCard title="Movimentacoes" description="Lancamentos vinculados a esta conta.">
          <StatementTable transactions={account.transactions} />
        </SectionCard>
      </section>
    </div>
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
  if (!transactions.length) return <EmptyState>Nenhuma movimentacao encontrada.</EmptyState>;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Data</TableHead>
          <TableHead>Descricao</TableHead>
          <TableHead>Tipo</TableHead>
          <TableHead>Categoria</TableHead>
          <TableHead>Cartao</TableHead>
          <TableHead>Divida</TableHead>
          <TableHead className="text-right">Valor</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {transactions.map((transaction) => (
          <TableRow key={transaction.id}>
            <TableCell>{shortDate(transaction.dueDate)}</TableCell>
            <TableCell><strong className="font-medium">{transaction.description}</strong></TableCell>
            <TableCell><TypeBadge type={transaction.type} /></TableCell>
            <TableCell className="text-muted-foreground">{categoryLabel(transaction.category)}</TableCell>
            <TableCell className="text-muted-foreground">{transaction.creditCard?.name ?? "-"}</TableCell>
            <TableCell className="text-muted-foreground">{transaction.debt?.description ?? "-"}</TableCell>
            <TableCell className="text-right">
              <Money
                tone={transaction.type === "EXPENSE" ? "negative" : "positive"}
                value={currency(toNumber(transaction.amount))}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
