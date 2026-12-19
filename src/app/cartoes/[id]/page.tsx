import { notFound } from "next/navigation";
import { CreditCard } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { currency, shortDate, toNumber } from "@/lib/finance";
import { EmptyState, MetricCard, Money, PageHeader, SectionCard } from "@/components/finance/common";
import { BrandLogo } from "@/components/finance/brand-logo";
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
    <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-8 px-5 py-6 md:px-8 md:py-8">
      <PageHeader
        eyebrow="Extrato de cartao"
        title={card.name}
        description={`${card.issuer} - fecha dia ${card.closingDay} - vence dia ${card.dueDay}`}
        leading={<BrandLogo name={card.issuer} size={40} />}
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
                  <TableHead className="text-right">Valor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {card.transactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell>{shortDate(transaction.dueDate)}</TableCell>
                    <TableCell><strong className="font-medium">{transaction.description}</strong></TableCell>
                    <TableCell className="text-muted-foreground">{categoryLabel(transaction.category)}</TableCell>
                    <TableCell className="text-muted-foreground">{transaction.account?.name ?? "-"}</TableCell>
                    <TableCell className="text-muted-foreground">{transaction.debt?.description ?? "-"}</TableCell>
                    <TableCell>{transaction.installmentNumber && transaction.totalInstallments ? `${transaction.installmentNumber}/${transaction.totalInstallments}` : "-"}</TableCell>
                    <TableCell className="text-right">
                      <Money tone="negative" value={currency(toNumber(transaction.amount))} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <EmptyState>Nenhuma movimentacao encontrada.</EmptyState>
          )}
        </SectionCard>
      </section>
    </div>
  );
}
