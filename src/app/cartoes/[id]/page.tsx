import { notFound } from "next/navigation";
import { CreditCard } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { currency, shortDate, toNumber } from "@/lib/finance";
import { MetricCard, PageHeader, SectionCard } from "@/components/finance/common";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const dynamic = "force-dynamic";

function categoryLabel(category: { group: string; name: string } | null) {
  if (!category) return "-";
  return `${category.group || "Geral"} > ${category.name}`;
}

export default async function CreditCardStatementPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const card = await prisma.creditCard.findUnique({
    where: { id },
    include: {
      transactions: {
        include: { category: true, account: true, debt: true },
        orderBy: { dueDate: "desc" }
      }
    }
  });

  if (!card) notFound();

  const usedLimit = toNumber(card.currentBalance);
  const availableLimit = toNumber(card.limitAmount) - usedLimit;

  return (
    <div className="flex w-full min-w-0 flex-col gap-6 p-4 md:p-6">
      <PageHeader
        eyebrow="Extrato de cartao"
        title={card.name}
        description={`${card.issuer} - fecha dia ${card.closingDay} - vence dia ${card.dueDay}`}
        action={<Badge variant="secondary"><CreditCard /> {currency(usedLimit)}</Badge>}
      />
      <section className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <MetricCard title="Limite" value={currency(toNumber(card.limitAmount))} />
        <MetricCard title="Usado" value={currency(usedLimit)} tone="negative" />
        <MetricCard title="Disponivel" value={currency(availableLimit)} tone={availableLimit < 0 ? "negative" : "positive"} />
      </section>
      <section className="min-w-0">
        <SectionCard title="Movimentacoes" description="Compras e despesas vinculadas a este cartao.">
          {card.transactions.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Descricao</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Conta</TableHead>
                  <TableHead>Divida</TableHead>
                  <TableHead>Parcela</TableHead>
                  <TableHead>Valor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {card.transactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell>{shortDate(transaction.dueDate)}</TableCell>
                    <TableCell><strong>{transaction.description}</strong></TableCell>
                    <TableCell>{categoryLabel(transaction.category)}</TableCell>
                    <TableCell>{transaction.account?.name ?? "-"}</TableCell>
                    <TableCell>{transaction.debt?.description ?? "-"}</TableCell>
                    <TableCell>{transaction.installmentNumber && transaction.totalInstallments ? `${transaction.installmentNumber}/${transaction.totalInstallments}` : "-"}</TableCell>
                    <TableCell className="text-right font-semibold text-destructive tabular-nums">{currency(toNumber(transaction.amount))}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p>Nenhuma movimentacao encontrada.</p>
          )}
        </SectionCard>
      </section>
    </div>
  );
}
