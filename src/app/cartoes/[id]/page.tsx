import { notFound } from "next/navigation";
import { CreditCard } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { currency, shortDate, toNumber } from "@/lib/finance";
import { MetricCard, PageHeader, SectionCard } from "@/components/finance/common";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";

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
    <main className="main">
      <PageHeader
        eyebrow="Extrato de cartao"
        title={card.name}
        description={`${card.issuer} - fecha dia ${card.closingDay} - vence dia ${card.dueDay}`}
        action={<span className="badge"><CreditCard size={15} /> {currency(usedLimit)}</span>}
      />
      <section className="grid grid-3">
        <MetricCard title="Limite" value={currency(toNumber(card.limitAmount))} />
        <MetricCard title="Usado" value={currency(usedLimit)} tone="negative" />
        <MetricCard title="Disponivel" value={currency(availableLimit)} tone={availableLimit < 0 ? "negative" : "positive"} />
      </section>
      <section className="section">
        <SectionCard title="Movimentacoes" description="Compras e despesas vinculadas a este cartao.">
          {card.transactions.length ? (
            <Table>
              <THead>
                <TR>
                  <TH>Data</TH>
                  <TH>Descricao</TH>
                  <TH>Categoria</TH>
                  <TH>Conta</TH>
                  <TH>Divida</TH>
                  <TH>Parcela</TH>
                  <TH>Valor</TH>
                </TR>
              </THead>
              <TBody>
                {card.transactions.map((transaction) => (
                  <TR key={transaction.id}>
                    <TD>{shortDate(transaction.dueDate)}</TD>
                    <TD><strong>{transaction.description}</strong></TD>
                    <TD>{categoryLabel(transaction.category)}</TD>
                    <TD>{transaction.account?.name ?? "-"}</TD>
                    <TD>{transaction.debt?.description ?? "-"}</TD>
                    <TD>{transaction.installmentNumber && transaction.totalInstallments ? `${transaction.installmentNumber}/${transaction.totalInstallments}` : "-"}</TD>
                    <TD className="money-negative">{currency(toNumber(transaction.amount))}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          ) : (
            <p>Nenhuma movimentacao encontrada.</p>
          )}
        </SectionCard>
      </section>
    </main>
  );
}
